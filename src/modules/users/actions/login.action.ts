
"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/schemas/auth.schema";
import { safeCreateAuditLog } from "@/modules/audit/audit.service";

import {
  AUDIT_ACTIONS,
  AUDIT_ENTITIES,
} from "@/modules/audit/audit.types";

export type LoginState = {
  success: boolean;
  message: string;
  fieldErrors?: {
    email?: string[];
    password?: string[];
  };
};

type LoginFailureReason =
  | "INVALID_CREDENTIALS"
  | "EMAIL_NOT_CONFIRMED"
  | "USER_NOT_FOUND"
  | "USER_INACTIVE"
  | "INVALID_ROLE"
  | "PROVIDER_ERROR"
  | "INTERNAL_ERROR";

async function auditLoginFailure(
  reason: LoginFailureReason,
  actorId: string | null = null
): Promise<void> {
  await safeCreateAuditLog({
    actorId,
    action: AUDIT_ACTIONS.AUTH_LOGIN_FAILED,
    entityType: AUDIT_ENTITIES.AUTH,
    entityId: actorId,
    changes: {
      method: "PASSWORD",
      reason,
      status: "FAILED",
    },
  });
}

export async function loginAction(
  _previousState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const result = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!result.success) {
    return {
      success: false,
      message: "Verifique os campos informados.",
      fieldErrors: result.error.flatten().fieldErrors,
    };
  }

  const genericError: LoginState = {
    success: false,
    message: "E-mail ou senha invalidos, ou acesso nao autorizado.",
  };

  const supabase = await createClient();

  try {
    const { data, error } =
      await supabase.auth.signInWithPassword({
        email: result.data.email,
        password: result.data.password,
      });

    // Credenciais invalidas ou falha no Supabase
    if (error || !data.user || !data.session) {
      await auditLoginFailure(
        error?.code === "invalid_credentials"
          ? "INVALID_CREDENTIALS"
          : error?.code === "email_not_confirmed"
            ? "EMAIL_NOT_CONFIRMED"
            : "PROVIDER_ERROR"
      );

      return genericError;
    }

    // E-mail nao confirmado
    if (!data.user.email_confirmed_at) {
      await supabase.auth.signOut({ scope: "local" });

      await auditLoginFailure("EMAIL_NOT_CONFIRMED");

      return genericError;
    }

    const internalUser = await prisma.user.findUnique({
      where: {
        supabaseId: data.user.id,
      },
      select: {
        id: true,
        active: true,
        role: true,
      },
    });

    // Usuario inexistente ou inativo
    if (!internalUser || !internalUser.active) {
      await supabase.auth.signOut({ scope: "local" });

      await auditLoginFailure(
        !internalUser
          ? "USER_NOT_FOUND"
          : "USER_INACTIVE",
        internalUser?.id ?? null
      );

      return genericError;
    }

    // Papel administrativo invalido
    if (
      internalUser.role !== "ADMIN" &&
      internalUser.role !== "EMPLOYEE"
    ) {
      await supabase.auth.signOut({ scope: "local" });

      await auditLoginFailure(
        "INVALID_ROLE",
        internalUser.id
      );

      return genericError;
    }

    const updated = await prisma.user.updateMany({
      where: {
        id: internalUser.id,
        active: true,
      },
      data: {
        lastLoginAt: new Date(),
      },
    });

    // Falha na atualizacao do usuario
    if (updated.count !== 1) {
      await supabase.auth.signOut({ scope: "local" });

      await auditLoginFailure(
        "INTERNAL_ERROR",
        internalUser.id
      );

      return genericError;
    }

    // Login aprovado em todas as validacoes
    await safeCreateAuditLog({
      actorId: internalUser.id,
      action: AUDIT_ACTIONS.AUTH_LOGIN_SUCCESS,
      entityType: AUDIT_ENTITIES.AUTH,
      entityId: internalUser.id,
      changes: {
        role: internalUser.role,
        method: "PASSWORD",
        status: "SUCCESS",
      },
    });
  } catch {
    try {
      await supabase.auth.signOut({ scope: "local" });
    } catch {
      // A autorizacao continuara sendo verificada
      // em cada operacao protegida no servidor.
    }

    await auditLoginFailure("INTERNAL_ERROR");

    return {
      success: false,
      message: "Nao foi possivel realizar o login. Tente novamente.",
    };
  }

  redirect("/admin");
}
