
"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/schemas/auth.schema";

export type LoginState = {
  success: boolean;
  message: string;
  fieldErrors?: {
    email?: string[];
    password?: string[];
  };
};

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

    if (error || !data.user || !data.session) {
      return genericError;
    }

    if (!data.user.email_confirmed_at) {
      await supabase.auth.signOut({ scope: "local" });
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

    if (!internalUser || !internalUser.active) {
      await supabase.auth.signOut({ scope: "local" });
      return genericError;
    }

    if (
      internalUser.role !== "ADMIN" &&
      internalUser.role !== "EMPLOYEE"
    ) {
      await supabase.auth.signOut({ scope: "local" });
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

    if (updated.count !== 1) {
      await supabase.auth.signOut({ scope: "local" });
      return genericError;
    }
  } catch {
    try {
      await supabase.auth.signOut({ scope: "local" });
    } catch {
      // A autorizacao continuara sendo verificada
      // em cada operacao protegida no servidor.
    }

    return {
      success: false,
      message: "Nao foi possivel realizar o login. Tente novamente.",
    };
  }

  redirect("/admin");
}
