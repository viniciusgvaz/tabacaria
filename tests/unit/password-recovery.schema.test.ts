
import { describe, it, expect } from "vitest";

import {
  forgotPasswordSchema,
  resetPasswordSchema,
} from "../../src/schemas/auth.schema";

describe("forgotPasswordSchema", () => {
  it("deve aceitar um e-mail valido", () => {
    const result = forgotPasswordSchema.safeParse({
      email: "admin@example.com",
    });

    expect(result.success).toBe(true);
  });

  it("deve rejeitar um e-mail invalido", () => {
    const result = forgotPasswordSchema.safeParse({
      email: "email-invalido",
    });

    expect(result.success).toBe(false);
  });

  it("deve rejeitar um e-mail vazio", () => {
    const result = forgotPasswordSchema.safeParse({
      email: "",
    });

    expect(result.success).toBe(false);
  });

  it("deve normalizar o e-mail", () => {
    const result = forgotPasswordSchema.parse({
      email: " ADMIN@EXAMPLE.COM ",
    });

    expect(result.email).toBe("admin@example.com");
  });
});

describe("resetPasswordSchema", () => {
  it("deve aceitar senhas validas e iguais", () => {
    const result = resetPasswordSchema.safeParse({
      password: "NovaSenha123!",
      confirmPassword: "NovaSenha123!",
    });

    expect(result.success).toBe(true);
  });

  it("deve rejeitar senhas curtas", () => {
    const result = resetPasswordSchema.safeParse({
      password: "123456",
      confirmPassword: "123456",
    });

    expect(result.success).toBe(false);
  });

  it("deve rejeitar senhas diferentes", () => {
    const result = resetPasswordSchema.safeParse({
      password: "NovaSenha123!",
      confirmPassword: "OutraSenha123!",
    });

    expect(result.success).toBe(false);
  });

  it("deve rejeitar confirmacao vazia", () => {
    const result = resetPasswordSchema.safeParse({
      password: "NovaSenha123!",
      confirmPassword: "",
    });

    expect(result.success).toBe(false);
  });

  it("deve rejeitar senha acima de 72 bytes", () => {
    const password = "a".repeat(73);

    const result = resetPasswordSchema.safeParse({
      password,
      confirmPassword: password,
    });

    expect(result.success).toBe(false);
  });

  it("deve preservar os espacos da senha", () => {
    const password = " NovaSenha123! ";

    const result = resetPasswordSchema.parse({
      password,
      confirmPassword: password,
    });

    expect(result.password).toBe(password);
  });
});
