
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

export type ResetPasswordState = {
  success: boolean;
  message: string;
  fieldErrors?: {
    password?: string[];
    confirmPassword?: string[];
  };
};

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

  try {
    const supabase = await createRecoveryClient();

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      await clearRecoverySession();
      return invalidSession;
    }

    const claimsResult = await supabase.auth.getClaims();
    const claims = claimsResult.data?.claims;

    if (
      claimsResult.error ||
      claims?.sub !== user.id ||
      typeof claims.session_id !== "string"
    ) {
      await clearRecoverySession();
      return invalidSession;
    }

    const validRecovery = await hasValidRecoverySession(
      user.id,
      claims.session_id
    );

    if (!validRecovery) {
      return invalidSession;
    }

    const internalUser = await prisma.user.findUnique({
      where: {
        supabaseId: user.id,
      },
      select: {
        active: true,
      },
    });

    if (!internalUser?.active) {
      await clearRecoverySession();
      await supabase.auth.signOut({ scope: "local" });

      return invalidSession;
    }

    const consumed = await consumeRecoveryGrant(
  user.id,
  claims.session_id
);

if (!consumed) {
  return {
    success: false,
    message:
      "Autorizacao expirada ou ja utilizada. Solicite um novo link.",
  };
}

await clearRecoverySession();

const { error } = await supabase.auth.updateUser({
  password: result.data.password,
});

    if (error) {
  await supabase.auth.signOut({
    scope: "local",
  });

  return {
    success: false,
    message:
      "Nao foi possivel redefinir a senha. Solicite um novo link de recuperacao.",
  };
}

    await clearRecoverySession();

    const { error: logoutError } =
      await supabase.auth.signOut({
        scope: "global",
      });

    if (logoutError) {
      console.warn(
        "[AUTH] Falha ao revogar sessoes:",
        logoutError.code ?? logoutError.status
      );

      await supabase.auth.signOut({
        scope: "local",
      });
    }
  } catch {
    return {
      success: false,
      message:
        "Nao foi possivel concluir a operacao. Tente novamente ou solicite outro link.",
    };
  }

  redirect("/auth/login?reset=success");
}
