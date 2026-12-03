
import { describe, it, expect } from "vitest";
import { loginSchema } from "../../src/schemas/auth.schema";

describe("loginSchema", () => {
  it("deve aceitar credenciais validas", () => {
    const result = loginSchema.safeParse({
      email: "admin@example.com",
      password: "Password123!",
    });

    expect(result.success).toBe(true);
  });

  it("deve rejeitar e-mail invalido", () => {
    const result = loginSchema.safeParse({
      email: "email-invalido",
      password: "Password123!",
    });

    expect(result.success).toBe(false);
  });

  it("deve rejeitar e-mail vazio", () => {
    const result = loginSchema.safeParse({
      email: "",
      password: "Password123!",
    });

    expect(result.success).toBe(false);
  });

  it("deve rejeitar senha vazia", () => {
    const result = loginSchema.safeParse({
      email: "admin@example.com",
      password: "",
    });

    expect(result.success).toBe(false);
  });

  it("deve normalizar o e-mail", () => {
    const result = loginSchema.parse({
      email: "  ADMIN@EXAMPLE.COM  ",
      password: "Password123!",
    });

    expect(result.email).toBe("admin@example.com");
  });

  it("deve preservar a senha original", () => {
    const password = " Password123! ";

    const result = loginSchema.parse({
      email: "admin@example.com",
      password,
    });

    expect(result.password).toBe(password);
  });

  it("deve rejeitar senha acima do limite", () => {
    const result = loginSchema.safeParse({
      email: "admin@example.com",
      password: "a".repeat(1025),
    });

    expect(result.success).toBe(false);
  });
});
