
import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Informe seu e-mail.")
    .email("Informe um e-mail valido.")
    .max(255, "E-mail muito longo.")
    .transform((email) => email.toLowerCase()),

  password: z
    .string()
    .min(1, "Informe sua senha.")
    .max(1024, "Senha muito longa."),
});

export type LoginInput = z.infer<typeof loginSchema>;


// ==========================================
// FORGOT PASSWORD
// ==========================================

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Informe seu e-mail.")
    .email("Informe um e-mail valido.")
    .max(255, "E-mail muito longo.")
    .transform((email) => email.toLowerCase()),
});

export type ForgotPasswordInput = z.infer<
  typeof forgotPasswordSchema
>;

// ==========================================
// RESET PASSWORD
// ==========================================

export const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(12, "A senha deve possuir pelo menos 12 caracteres.")
      .refine(
        (password) =>
          new TextEncoder().encode(password).length <= 72,
        "A senha deve possuir no maximo 72 bytes."
      ),

    confirmPassword: z
      .string()
      .min(1, "Confirme sua nova senha."),
  })
  .refine(
    (data) => data.password === data.confirmPassword,
    {
      message: "As senhas nao coincidem.",
      path: ["confirmPassword"],
    }
  );

export type ResetPasswordInput = z.infer<
  typeof resetPasswordSchema
>;
