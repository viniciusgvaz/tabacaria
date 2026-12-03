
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

export async function POST(request: NextRequest) {
  const configuredAppUrl = process.env.NEXT_PUBLIC_APP_URL;

  if (!configuredAppUrl) {
    return NextResponse.json(
      { message: "Configuracao indisponivel." },
      { status: 503 }
    );
  }

  const allowedOrigin = new URL(configuredAppUrl).origin;
  const requestOrigin = request.headers.get("origin");
  

  if (requestOrigin !== allowedOrigin) {
    return NextResponse.json(
      { message: "Origem da requisicao nao autorizada." },
      {
        status: 403,
        headers: {
          "Cache-Control": "private, no-store",
        },
      }
    );
  }

  const formData = await request.formData();


  const tokenHash = formData.get("token_hash");
  const type = formData.get("type");

 

  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL ??
    "http://localhost:3000";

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

  if (
  typeof tokenHash !== "string" ||
  !tokenHash ||
  type !== "recovery"
) {
    return respond(errorUrl);
  }

  const supabase = await createRecoveryClient();

  try {
    const { data, error } =
      await supabase.auth.verifyOtp({
        
        token_hash: tokenHash,
        type: "recovery",
      });


    if (error || !data.user || !data.session) {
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

    if (!internalUser?.active) {
      await supabase.auth.signOut({ scope: "local" });
      return respond(errorUrl);
    }

    const claimsResult = await supabase.auth.getClaims();
    const claims = claimsResult.data?.claims;

    if (
      claimsResult.error ||
      claims?.sub !== data.user.id ||
      typeof claims.session_id !== "string"
    ) {
      await supabase.auth.signOut({ scope: "local" });
      return respond(errorUrl);
    }

    console.log("[RECOVERY] Registrando autorizacao no MySQL...");

await registerRecoveryGrant(
  data.user.id,
  claims.session_id
);

console.log("[RECOVERY] Autorizacao registrada com sucesso.");
console.log("[RECOVERY] Criando cookie de recuperacao...");

await createRecoverySession(
  data.user.id,
  claims.session_id
);

console.log("[RECOVERY] Cookie criado com sucesso.");

    return respond(successUrl);
  } catch (error) {
    console.error(
  "[RECOVERY] Mensagem da excecao:",
  error instanceof Error
    ? error.message
    : "Erro desconhecido"
);
  console.error(
    "[RECOVERY] Tipo da excecao:",
    error instanceof Error ? error.name : "UnknownError"
  );

  console.error(
    "[RECOVERY] Codigo da excecao:",
    typeof error === "object" &&
    error !== null &&
    "code" in error
      ? error.code
      : "UNKNOWN"
  );
    await clearRecoverySession();

    try {
      await supabase.auth.signOut({ scope: "local" });
    } catch {
      // A autorizacao temporaria ja foi removida.
    }

    return respond(errorUrl);
  }
}
