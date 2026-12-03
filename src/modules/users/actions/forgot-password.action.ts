
"use server";

import { createClient } from "@/lib/supabase/server";
import { forgotPasswordSchema } from "@/schemas/auth.schema";

export type ForgotPasswordState = {
  success: boolean;
  message: string;
  fieldErrors?: {
    email?: string[];
  };
};

export async function forgotPasswordAction(
  _previousState: ForgotPasswordState,
  formData: FormData
): Promise<ForgotPasswordState> {
  const result = forgotPasswordSchema.safeParse({
    email: formData.get("email"),
  });

  if (!result.success) {
    return {
      success: false,
      message: "Verifique o e-mail informado.",
      fieldErrors: result.error.flatten().fieldErrors,
    };
  }

  const genericResponse: ForgotPasswordState = {
    success: true,
    message:
      "Se o e-mail informado estiver cadastrado, voce recebera um link para redefinir sua senha.",
  };

  try {
    const appUrl = process.env.NEXT_PUBLIC_APP_URL;

    if (!appUrl) {
      throw new Error("NEXT_PUBLIC_APP_URL nao configurada.");
    }

    const redirectTo = new URL(
      "/auth/reset-password",
      appUrl
    ).toString();

    const supabase = await createClient();

    const { error } =
      await supabase.auth.resetPasswordForEmail(
        result.data.email,
        {
          redirectTo,
        }
      );

    if (error) {
      console.warn(
        "[AUTH] Falha na solicitacao de recuperacao:",
        error.code ?? error.status
      );
    }

    return genericResponse;
  } catch {
    console.error(
      "[AUTH] Falha interna no servico de recuperacao."
    );

    return genericResponse;
  }
}
