
"use server";

import { redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { createRecoveryClient } from "@/lib/supabase/recovery";

import {
  consumeRecoveryGrant,
} from "@/lib/auth/recovery-grant";

import {
  hasValidRecoverySession,
  clearRecoverySession,
} from "@/lib/auth/recovery-session";

import {
  resetPasswordSchema,
} from "@/schemas/auth.schema";

import {
  safeCreateAuditLog,
} from "@/modules/audit/audit.service";

import {
  AUDIT_ACTIONS,
  AUDIT_ENTITIES,
} from "@/modules/audit/audit.types";

export type ResetPasswordState = {
  success: boolean;
  message: string;
  fieldErrors?: {
    password?: string[];
    confirmPassword?: string[];
  };
};

type ResetFailureReason =
  | "INVALID_RECOVERY_SESSION"
  | "USER_NOT_FOUND"
  | "USER_INACTIVE"
  | "RECOVERY_GRANT_CONSUMED"
  | "PROVIDER_ERROR"
  | "INTERNAL_ERROR";

async function auditResetFailure(
  reason: ResetFailureReason,
  actorId: string | null = null
): Promise<void> {
  await safeCreateAuditLog({
    actorId,
    action: AUDIT_ACTIONS.AUTH_PASSWORD_RESET_FAILED,
    entityType: AUDIT_ENTITIES.AUTH,
    entityId: actorId,
    changes: {
      method: "EMAIL_RECOVERY",
      reason,
      status: "FAILED",
    },
  });
}

export async function resetPasswordAction(
  _previousState: ResetPasswordState,
  formData: FormData
): Promise<ResetPasswordState> {
  const result = resetPasswordSchema.safeParse({
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!result.success) {
    return {
      success: false,
      message: "Verifique os campos informados.",
      fieldErrors: result.error.flatten().fieldErrors,
    };
  }

  const invalidSession: ResetPasswordState = {
    success: false,
    message:
      "Sessao de recuperacao invalida ou expirada. Solicite um novo link.",
  };

  let actorId: string | null = null;
  let passwordUpdated = false;

  try {
    const supabase = await createRecoveryClient();

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    // Validacao do usuario autenticado
    if (userError || !user) {
      await clearRecoverySession();

      await auditResetFailure(
        "INVALID_RECOVERY_SESSION"
      );

      return invalidSession;
    }

    const claimsResult =
      await supabase.auth.getClaims();

    const claims = claimsResult.data?.claims;

    // Validacao das claims
    if (
      claimsResult.error ||
      claims?.sub !== user.id ||
      typeof claims.session_id !== "string"
    ) {
      await clearRecoverySession();

      await auditResetFailure(
        "INVALID_RECOVERY_SESSION"
      );

      return invalidSession;
    }

    // Validacao da sessao temporaria assinada
    const validRecovery =
      await hasValidRecoverySession(
        user.id,
        claims.session_id
      );

    if (!validRecovery) {
      await auditResetFailure(
        "INVALID_RECOVERY_SESSION"
      );

      return invalidSession;
    }

    // Consultar usuario interno
    const internalUser =
      await prisma.user.findUnique({
        where: {
          supabaseId: user.id,
        },
        select: {
          id: true,
          active: true,
        },
      });

    actorId = internalUser?.id ?? null;

    if (!internalUser?.active) {
      await clearRecoverySession();

      await auditResetFailure(
        !internalUser
          ? "USER_NOT_FOUND"
          : "USER_INACTIVE",
        actorId
      );

      await supabase.auth.signOut({
        scope: "local",
      });

      return invalidSession;
    }

    // Consumo atomico da autorizacao temporaria
    const consumed =
      await consumeRecoveryGrant(
        user.id,
        claims.session_id
      );

    if (!consumed) {
      await auditResetFailure(
        "RECOVERY_GRANT_CONSUMED",
        actorId
      );

      return {
        success: false,
        message:
          "Autorizacao expirada ou ja utilizada. Solicite um novo link.",
      };
    }

    await clearRecoverySession();

    // Atualizacao efetiva da senha
    const { error } =
      await supabase.auth.updateUser({
        password: result.data.password,
      });

    if (error) {
      await auditResetFailure(
        "PROVIDER_ERROR",
        actorId
      );

      await supabase.auth.signOut({
        scope: "local",
      });

      return {
        success: false,
        message:
          "Nao foi possivel redefinir a senha. Solicite um novo link de recuperacao.",
      };
    }

    passwordUpdated = true;

    // Auditoria da redefinicao bem-sucedida
    await safeCreateAuditLog({
      actorId: internalUser.id,
      action:
        AUDIT_ACTIONS.AUTH_PASSWORD_RESET_SUCCESS,
      entityType: AUDIT_ENTITIES.AUTH,
      entityId: internalUser.id,
      changes: {
        method: "EMAIL_RECOVERY",
        status: "SUCCESS",
      },
    });

    await clearRecoverySession();

    // Revogacao das sessoes existentes
    const { error: logoutError } =
      await supabase.auth.signOut({
        scope: "global",
      });

    if (logoutError) {
      console.warn(
        "[AUTH] Falha ao revogar sessoes."
      );

      const { error: localLogoutError } =
        await supabase.auth.signOut({
          scope: "local",
        });

      if (localLogoutError) {
        console.warn(
          "[AUTH] Falha ao encerrar sessao local."
        );
      }
    }
  } catch {
    if (!passwordUpdated) {
      await auditResetFailure(
        "INTERNAL_ERROR",
        actorId
      );

      return {
        success: false,
        message:
          "Nao foi possivel concluir a operacao. Tente novamente ou solicite outro link.",
      };
    }

    console.warn(
      "[AUTH] Senha alterada, mas houve falha nas operacoes posteriores."
    );

    try {
      const recoveryClient =
        await createRecoveryClient();

      await recoveryClient.auth.signOut({
        scope: "local",
      });
    } catch {
      console.warn(
        "[AUTH] Falha no encerramento da sessao de recuperacao."
      );
    }
  }

  redirect("/auth/login?reset=success");
}
