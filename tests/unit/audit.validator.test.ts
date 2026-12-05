
import {
  describe,
  expect,
  it,
} from "vitest";

import {
  AUDIT_ACTIONS,
  AUDIT_ENTITIES,
  type AuditAction,
} from "@/modules/audit/audit.types";

import {
  isValidAuditAction,
  isValidAuditEntity,
  validateAuditChanges,
} from "@/modules/audit/audit.validator";

describe("Audit Validator", () => {
  describe("isValidAuditAction", () => {
    it.each(
      Object.values(AUDIT_ACTIONS)
    )("aceita evento valido: %s", (action) => {
      expect(
        isValidAuditAction(action)
      ).toBe(true);
    });

    it.each([
      "INVALID_ACTION",
      "",
      null,
      undefined,
      123,
      {},
      "auth_login_success",
    ])("rejeita evento invalido: %s", (action) => {
      expect(
        isValidAuditAction(action)
      ).toBe(false);
    });
  });

  describe("isValidAuditEntity", () => {
    it.each(
      Object.values(AUDIT_ENTITIES)
    )("aceita entidade valida: %s", (entity) => {
      expect(
        isValidAuditEntity(entity)
      ).toBe(true);
    });

    it.each([
      "INVALID_ENTITY",
      "",
      null,
      undefined,
      123,
      {},
      "auth",
    ])("rejeita entidade invalida: %s", (entity) => {
      expect(
        isValidAuditEntity(entity)
      ).toBe(false);
    });
  });

  describe("validateAuditChanges", () => {
    it("valida login bem-sucedido", () => {
      expect(
        validateAuditChanges(
          AUDIT_ACTIONS.AUTH_LOGIN_SUCCESS,
          {
            role: "ADMIN",
            method: "PASSWORD",
            status: "SUCCESS",
          }
        )
      ).toEqual({
        role: "ADMIN",
        method: "PASSWORD",
        status: "SUCCESS",
      });
    });

    it("valida falha de login", () => {
      expect(
        validateAuditChanges(
          AUDIT_ACTIONS.AUTH_LOGIN_FAILED,
          {
            method: "PASSWORD",
            reason: "INVALID_CREDENTIALS",
            status: "FAILED",
          }
        )
      ).toEqual({
        method: "PASSWORD",
        reason: "INVALID_CREDENTIALS",
        status: "FAILED",
      });
    });

    it("valida logout", () => {
      expect(
        validateAuditChanges(
          AUDIT_ACTIONS.AUTH_LOGOUT,
          {
            role: "EMPLOYEE",
            scope: "LOCAL",
            status: "SUCCESS",
          }
        )
      ).toEqual({
        role: "EMPLOYEE",
        scope: "LOCAL",
        status: "SUCCESS",
      });
    });

    it("valida solicitacao de recuperacao", () => {
      expect(
        validateAuditChanges(
          AUDIT_ACTIONS.AUTH_PASSWORD_RESET_REQUESTED,
          {
            method: "EMAIL_RECOVERY",
            status: "REQUESTED",
          }
        )
      ).toEqual({
        method: "EMAIL_RECOVERY",
        status: "REQUESTED",
      });
    });

    it("valida redefinicao bem-sucedida", () => {
      expect(
        validateAuditChanges(
          AUDIT_ACTIONS.AUTH_PASSWORD_RESET_SUCCESS,
          {
            method: "EMAIL_RECOVERY",
            status: "SUCCESS",
          }
        )
      ).toEqual({
        method: "EMAIL_RECOVERY",
        status: "SUCCESS",
      });
    });

    it("valida falha de recuperacao", () => {
      expect(
        validateAuditChanges(
          AUDIT_ACTIONS.AUTH_PASSWORD_RESET_FAILED,
          {
            method: "EMAIL_RECOVERY",
            reason: "EXPIRED_TOKEN",
            status: "FAILED",
          }
        )
      ).toEqual({
        method: "EMAIL_RECOVERY",
        reason: "EXPIRED_TOKEN",
        status: "FAILED",
      });
    });

    it("valida acesso nao autenticado", () => {
      expect(
        validateAuditChanges(
          AUDIT_ACTIONS.AUTH_ACCESS_DENIED,
          {
            reason: "UNAUTHENTICATED",
            httpStatus: 401,
            status: "DENIED",
          }
        )
      ).toEqual({
        reason: "UNAUTHENTICATED",
        httpStatus: 401,
        status: "DENIED",
      });
    });

    it("valida permissao insuficiente", () => {
      expect(
        validateAuditChanges(
          AUDIT_ACTIONS.AUTH_ACCESS_DENIED,
          {
            role: "EMPLOYEE",
            reason: "INSUFFICIENT_PERMISSION",
            httpStatus: 403,
            status: "DENIED",
          }
        )
      ).toEqual({
        role: "EMPLOYEE",
        reason: "INSUFFICIENT_PERMISSION",
        httpStatus: 403,
        status: "DENIED",
      });
    });

    it("valida rejeicao por CSRF", () => {
      expect(
        validateAuditChanges(
          AUDIT_ACTIONS.AUTH_ACCESS_DENIED,
          {
            reason: "INVALID_ORIGIN",
            httpStatus: 403,
            status: "DENIED",
          }
        )
      ).toEqual({
        reason: "INVALID_ORIGIN",
        httpStatus: 403,
        status: "DENIED",
      });
    });

    it("remove campos sensiveis nao autorizados", () => {
      const result = validateAuditChanges(
        AUDIT_ACTIONS.AUTH_LOGIN_SUCCESS,
        {
          role: "ADMIN",
          password: "senha-ficticia",
          email: "teste@example.com",
          accessToken: "token-ficticio",
          secret: "segredo-ficticio",
        }
      );

      expect(result).toEqual({
        role: "ADMIN",
      });
    });

    it("remove campos desconhecidos", () => {
      expect(
        validateAuditChanges(
          AUDIT_ACTIONS.AUTH_LOGIN_SUCCESS,
          {
            role: "ADMIN",
            unknownField: "value",
            message: "texto livre",
          }
        )
      ).toEqual({
        role: "ADMIN",
      });
    });

    it("remove papel administrativo invalido", () => {
      expect(
        validateAuditChanges(
          AUDIT_ACTIONS.AUTH_LOGIN_SUCCESS,
          {
            role: "SUPER_ADMIN",
            status: "SUCCESS",
          }
        )
      ).toEqual({
        status: "SUCCESS",
      });
    });

    it("remove valores arbitrarios", () => {
      expect(
        validateAuditChanges(
          AUDIT_ACTIONS.AUTH_LOGIN_FAILED,
          {
            reason: "texto livre confidencial",
            method: "INVALID_METHOD",
            status: "INVALID_STATUS",
          }
        )
      ).toEqual({});
    });

    it("remove codigo HTTP nao permitido", () => {
      expect(
        validateAuditChanges(
          AUDIT_ACTIONS.AUTH_ACCESS_DENIED,
          {
            httpStatus: 999,
            status: "DENIED",
          }
        )
      ).toEqual({
        status: "DENIED",
      });
    });

    it("remove objetos e arrays em campos restritos", () => {
      expect(
        validateAuditChanges(
          AUDIT_ACTIONS.AUTH_LOGIN_SUCCESS,
          {
            role: {
              password: "senha-ficticia",
            },
            method: ["PASSWORD"],
            status: "SUCCESS",
          }
        )
      ).toEqual({
        status: "SUCCESS",
      });
    });

    it("remove campos permitidos em outros eventos", () => {
      expect(
        validateAuditChanges(
          AUDIT_ACTIONS.AUTH_LOGIN_SUCCESS,
          {
            role: "ADMIN",
            scope: "GLOBAL",
            reason: "INTERNAL_ERROR",
            httpStatus: 403,
          }
        )
      ).toEqual({
        role: "ADMIN",
      });
    });

    it("nega metadados de eventos ainda nao configurados", () => {
      expect(
        validateAuditChanges(
          AUDIT_ACTIONS.PRODUCT_CREATED,
          {
            name: "Produto Teste",
            price: 100,
            active: true,
          }
        )
      ).toEqual({});
    });

    it("aceita metadados vazios", () => {
      expect(
        validateAuditChanges(
          AUDIT_ACTIONS.AUTH_LOGIN_SUCCESS,
          {}
        )
      ).toEqual({});
    });

    it("aceita ausencia de metadados", () => {
      expect(
        validateAuditChanges(
          AUDIT_ACTIONS.AUTH_LOGIN_SUCCESS
        )
      ).toEqual({});
    });

    it("rejeita evento invalido", () => {
      expect(() =>
        validateAuditChanges(
          "INVALID_ACTION" as AuditAction,
          {}
        )
      ).toThrow(
        "Evento de auditoria invalido."
      );
    });

    it("nao modifica os metadados originais", () => {
      const input = {
        role: "ADMIN",
        password: "senha-ficticia",
      };

      validateAuditChanges(
        AUDIT_ACTIONS.AUTH_LOGIN_SUCCESS,
        input
      );

      expect(input.password).toBe(
        "senha-ficticia"
      );

      expect(input.role).toBe("ADMIN");
    });

    it("ignora propriedades herdadas", () => {
      const input = Object.create({
        role: "ADMIN",
      });

      input.status = "SUCCESS";

      expect(
        validateAuditChanges(
          AUDIT_ACTIONS.AUTH_LOGIN_SUCCESS,
          input
        )
      ).toEqual({
        status: "SUCCESS",
      });
    });
  });
});
