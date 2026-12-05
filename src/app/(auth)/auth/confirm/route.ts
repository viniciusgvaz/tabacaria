
import { NextRequest, NextResponse } from "next/server";

import {
  createRecoveryClient,
} from "@/lib/supabase/recovery";

import {
  createRecoverySession,
  clearRecoverySession,
} from "@/lib/auth/recovery-session";

import { prisma } from "@/lib/prisma";

import {
  registerRecoveryGrant,
} from "@/lib/auth/recovery-grant";

import {
  safeCreateAuditLog,
} from "@/modules/audit/audit.service";

import {
  AUDIT_ACTIONS,
  AUDIT_ENTITIES,
} from "@/modules/audit/audit.types";

type RecoveryFailureReason =
  | "INVALID_TOKEN"
  | "EXPIRED_TOKEN"
  | "USER_NOT_FOUND"
  | "USER_INACTIVE"
  | "INVALID_RECOVERY_SESSION"
  | "PROVIDER_ERROR"
  | "INTERNAL_ERROR";

async function auditRecoveryFailure(
  reason: RecoveryFailureReason
): Promise<void> {
  await safeCreateAuditLog({
    actorId: null,
    action: AUDIT_ACTIONS.AUTH_PASSWORD_RESET_FAILED,
    entityType: AUDIT_ENTITIES.AUTH,
    entityId: null,
    changes: {
      method: "EMAIL_RECOVERY",
      reason,
      status: "FAILED",
    },
  });
}

export async function POST(request: NextRequest) {
  const configuredAppUrl =
    process.env.NEXT_PUBLIC_APP_URL;

  if (!configuredAppUrl) {
    return NextResponse.json(
      { message: "Configuracao indisponivel." },
      { status: 503 }
    );
  }

  const allowedOrigin =
    new URL(configuredAppUrl).origin;

  const requestOrigin =
    request.headers.get("origin");

  // Protecao contra CSRF
  
if (requestOrigin !== allowedOrigin) {
  await safeCreateAuditLog({
    actorId: null,
    action: AUDIT_ACTIONS.AUTH_ACCESS_DENIED,
    entityType: AUDIT_ENTITIES.AUTH,
    entityId: null,
    changes: {
      reason: "INVALID_ORIGIN",
      httpStatus: 403,
      status: "DENIED",
    },
  });

  return NextResponse.json(
    {
      message: "Origem da requisicao nao autorizada.",
    },
    {
      status: 403,
      headers: {
        "Cache-Control": "private, no-store",
      },
    }
  );
}


  const appUrl = configuredAppUrl;

  const errorUrl = new URL(
    "/auth/forgot-password?error=invalid_link",
    appUrl
  );

  const successUrl = new URL(
    "/auth/reset-password",
    appUrl
  );

  function respond(url: URL) {
    const response = NextResponse.redirect(url, 303);

    response.headers.set(
      "Cache-Control",
      "private, no-store"
    );

    response.headers.set(
      "Referrer-Policy",
      "no-referrer"
    );

    return response;
  }

  await clearRecoverySession();

  let formData: FormData;

  try {
    formData = await request.formData();
  } catch {
    await auditRecoveryFailure("INVALID_TOKEN");

    return respond(errorUrl);
  }

  const tokenHash = formData.get("token_hash");
  const type = formData.get("type");

  // Validacao dos parametros recebidos
  if (
    typeof tokenHash !== "string" ||
    !tokenHash ||
    type !== "recovery"
  ) {
    await auditRecoveryFailure("INVALID_TOKEN");

    return respond(errorUrl);
  }

  const supabase = await createRecoveryClient();

  try {
    const { data, error } =
      await supabase.auth.verifyOtp({
        token_hash: tokenHash,
        type: "recovery",
      });

    // Token invalido, expirado ou falha no provedor
    if (error || !data.user || !data.session) {
      await auditRecoveryFailure(
        error?.code === "otp_expired"
          ? "EXPIRED_TOKEN"
          : error?.code === "validation_failed" ||
              error?.code === "bad_json"
            ? "INVALID_TOKEN"
            : "PROVIDER_ERROR"
      );

      return respond(errorUrl);
    }

    const internalUser = await prisma.user.findUnique({
      where: {
        supabaseId: data.user.id,
      },
      select: {
        active: true,
      },
    });

    // Usuario inexistente ou inativo
    if (!internalUser?.active) {
      await supabase.auth.signOut({
        scope: "local",
      });

      await auditRecoveryFailure(
        !internalUser
          ? "USER_NOT_FOUND"
          : "USER_INACTIVE"
      );

      return respond(errorUrl);
    }

    const claimsResult =
      await supabase.auth.getClaims();

    const claims = claimsResult.data?.claims;

    // Validacao da sessao de recuperacao
    if (
      claimsResult.error ||
      claims?.sub !== data.user.id ||
      typeof claims.session_id !== "string"
    ) {
      await supabase.auth.signOut({
        scope: "local",
      });

      await auditRecoveryFailure(
        "INVALID_RECOVERY_SESSION"
      );

      return respond(errorUrl);
    }

    // Registrar autorizacao temporaria no MySQL
    await registerRecoveryGrant(
      data.user.id,
      claims.session_id
    );

    // Criar sessao temporaria de recuperacao
    await createRecoverySession(
      data.user.id,
      claims.session_id
    );

    return respond(successUrl);
  } catch {
    console.error(
      "[RECOVERY] Falha interna na validacao da recuperacao."
    );

    await clearRecoverySession();

    try {
      await supabase.auth.signOut({
        scope: "local",
      });
    } catch {
      // A autorizacao temporaria ja foi removida.
    }

    await auditRecoveryFailure("INTERNAL_ERROR");

    return respond(errorUrl);
  }
}
