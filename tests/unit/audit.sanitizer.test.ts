
import {
  describe,
  expect,
  it,
} from "vitest";

import {
  isSensitiveField,
  sanitizeAuditChanges,
} from "@/modules/audit/audit.sanitizer";

import type {
  AuditChanges,
} from "@/modules/audit/audit.types";

describe("Audit Sanitizer", () => {
  describe("isSensitiveField", () => {
    it.each([
      "password",
      "Password",
      "PASSWORD",
      "senha",
      "accessToken",
      "refresh_token",
      "APP_SECRET",
      "authorization",
      "api-key",
      "private_key",
      "cookie",
      "DATABASE_URL",
      "cpf",
      "cnpj",
      "email",
      "telefone",
      "endereço",
      "session_id",
    ])("identifica campo sensivel: %s", (field) => {
      expect(
        isSensitiveField(field)
      ).toBe(true);
    });

    it.each([
      "role",
      "active",
      "status",
      "reason",
      "price",
      "quantity",
      "stock",
      "method",
      "httpStatus",
      "scope",
    ])("preserva campo permitido: %s", (field) => {
      expect(
        isSensitiveField(field)
      ).toBe(false);
    });
  });

  describe("sanitizeAuditChanges", () => {
    it("preserva valores nao sensiveis", () => {
      const result = sanitizeAuditChanges({
        role: "ADMIN",
        active: true,
        quantity: 10,
        previousValue: null,
      });

      expect(result).toEqual({
        role: "ADMIN",
        active: true,
        quantity: 10,
        previousValue: null,
      });
    });

    it("oculta credenciais", () => {
      const result = sanitizeAuditChanges({
        password: "senha-ficticia",
        accessToken: "token-ficticio",
        email: "teste@example.com",
      });

      expect(result).toEqual({
        password: "[REDACTED]",
        accessToken: "[REDACTED]",
        email: "[REDACTED]",
      });
    });

    it("sanitiza objetos aninhados", () => {
      const result = sanitizeAuditChanges({
        user: {
          role: "EMPLOYEE",
          password: "senha-ficticia",
        },
      });

      expect(result).toEqual({
        user: {
          role: "EMPLOYEE",
          password: "[REDACTED]",
        },
      });
    });

    it("sanitiza objetos dentro de arrays", () => {
      const result = sanitizeAuditChanges({
        items: [
          {
            role: "ADMIN",
            token: "token-ficticio",
          },
          {
            role: "EMPLOYEE",
            secret: "segredo-ficticio",
          },
        ],
      });

      expect(result).toEqual({
        items: [
          {
            role: "ADMIN",
            token: "[REDACTED]",
          },
          {
            role: "EMPLOYEE",
            secret: "[REDACTED]",
          },
        ],
      });
    });

    it("limita strings a 2000 caracteres", () => {
      const result = sanitizeAuditChanges({
        description: "a".repeat(5000),
      });

      expect(result.description).toBe(
        "a".repeat(2000)
      );
    });

    it("limita arrays a 100 elementos", () => {
      const result = sanitizeAuditChanges({
        items: Array.from(
          { length: 150 },
          (_, index) => index
        ),
      });

      expect(result.items).toHaveLength(100);
    });

    it("limita objetos a 100 campos", () => {
      const input = Object.fromEntries(
        Array.from(
          { length: 150 },
          (_, index) => [
            `field${index}`,
            index,
          ]
        )
      );

      const result =
        sanitizeAuditChanges(input);

      expect(
        Object.keys(result)
      ).toHaveLength(100);
    });

    it("limita profundidade de objetos", () => {
      let input: AuditChanges = {
        value: "deep-value",
      };

      for (let index = 0; index < 20; index++) {
        input = {
          nested: input,
        };
      }

      const result =
        sanitizeAuditChanges(input);

      const serialized =
        JSON.stringify(result);

      expect(serialized).toContain(
        "[MAX_DEPTH_REACHED]"
      );

      expect(serialized).not.toContain(
        "deep-value"
      );
    });

    it("converte numeros nao finitos em null", () => {
      const result = sanitizeAuditChanges({
        first: Number.NaN,
        second: Number.POSITIVE_INFINITY,
        third: Number.NEGATIVE_INFINITY,
      });

      expect(result).toEqual({
        first: null,
        second: null,
        third: null,
      });
    });

    it("remove chaves perigosas", () => {
      const input = JSON.parse(
        '{"__proto__":{"polluted":true},"constructor":1,"prototype":2,"role":"ADMIN"}'
      ) as AuditChanges;

      const result =
        sanitizeAuditChanges(input);

      expect(
        Object.hasOwn(result, "__proto__")
      ).toBe(false);

      expect(
        Object.hasOwn(result, "constructor")
      ).toBe(false);

      expect(
        Object.hasOwn(result, "prototype")
      ).toBe(false);

      expect(result.role).toBe("ADMIN");
    });

    it("nao modifica o objeto original", () => {
      const input = {
        role: "ADMIN",
        password: "senha-ficticia",
      };

      const result =
        sanitizeAuditChanges(input);

      expect(input.password).toBe(
        "senha-ficticia"
      );

      expect(result.password).toBe(
        "[REDACTED]"
      );
    });

    it("aceita objetos vazios", () => {
      expect(
        sanitizeAuditChanges({})
      ).toEqual({});
    });
  });
});
