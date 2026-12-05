
import {
  describe,
  expect,
  it,
} from "vitest";

import {
  auditLogFiltersSchema,
  auditLogIdSchema,
} from "@/modules/audit/audit.schema";

import {
  AUDIT_ACTIONS,
  AUDIT_ENTITIES,
} from "@/modules/audit/audit.types";

const validId =
  "11111111-1111-4111-8111-111111111111";

describe("Audit Schema", () => {
  describe("auditLogFiltersSchema", () => {
    it("aplica os valores padrao", () => {
      expect(
        auditLogFiltersSchema.parse({})
      ).toEqual({
        page: 1,
        pageSize: 20,
      });
    });

    it("converte parametros numericos em string", () => {
      expect(
        auditLogFiltersSchema.parse({
          page: "2",
          pageSize: "50",
        })
      ).toEqual({
        page: 2,
        pageSize: 50,
      });
    });

    it("aceita os limites maximos de paginacao", () => {
      expect(
        auditLogFiltersSchema.safeParse({
          page: 10000,
          pageSize: 100,
        }).success
      ).toBe(true);
    });

    it.each([
      0,
      -1,
      1.5,
      10001,
      "abc",
    ])("rejeita pagina invalida: %s", (page) => {
      expect(
        auditLogFiltersSchema.safeParse({
          page,
        }).success
      ).toBe(false);
    });

    it.each([
      0,
      -1,
      1.5,
      101,
      "abc",
    ])("rejeita pageSize invalido: %s", (pageSize) => {
      expect(
        auditLogFiltersSchema.safeParse({
          pageSize,
        }).success
      ).toBe(false);
    });

    it.each(
      Object.values(AUDIT_ACTIONS)
    )("aceita evento valido: %s", (action) => {
      expect(
        auditLogFiltersSchema.safeParse({
          action,
        }).success
      ).toBe(true);
    });

    it("rejeita evento invalido", () => {
      expect(
        auditLogFiltersSchema.safeParse({
          action: "INVALID_ACTION",
        }).success
      ).toBe(false);
    });

    it.each(
      Object.values(AUDIT_ENTITIES)
    )("aceita entidade valida: %s", (entityType) => {
      expect(
        auditLogFiltersSchema.safeParse({
          entityType,
        }).success
      ).toBe(true);
    });

    it("rejeita entidade invalida", () => {
      expect(
        auditLogFiltersSchema.safeParse({
          entityType: "INVALID_ENTITY",
        }).success
      ).toBe(false);
    });

    it("aceita actorId valido", () => {
      expect(
        auditLogFiltersSchema.safeParse({
          actorId: validId,
        }).success
      ).toBe(true);
    });

    it("rejeita actorId invalido", () => {
      expect(
        auditLogFiltersSchema.safeParse({
          actorId: "invalid-uuid",
        }).success
      ).toBe(false);
    });

    it("aceita entityId valido", () => {
      expect(
        auditLogFiltersSchema.safeParse({
          entityId: validId,
        }).success
      ).toBe(true);
    });

    it("remove espacos do entityId", () => {
      const result =
        auditLogFiltersSchema.parse({
          entityId: "  entity-123  ",
        });

      expect(result.entityId).toBe(
        "entity-123"
      );
    });

    it("rejeita entityId vazio", () => {
      expect(
        auditLogFiltersSchema.safeParse({
          entityId: "",
        }).success
      ).toBe(false);
    });

    it("rejeita entityId acima de 100 caracteres", () => {
      expect(
        auditLogFiltersSchema.safeParse({
          entityId: "a".repeat(101),
        }).success
      ).toBe(false);
    });

    it("aceita periodo valido", () => {
      expect(
        auditLogFiltersSchema.safeParse({
          dateFrom:
            "2026-12-01T00:00:00-03:00",
          dateTo:
            "2026-12-05T23:59:59-03:00",
        }).success
      ).toBe(true);
    });

    it("aceita datas iguais", () => {
      expect(
        auditLogFiltersSchema.safeParse({
          dateFrom:
            "2026-12-05T12:00:00Z",
          dateTo:
            "2026-12-05T12:00:00Z",
        }).success
      ).toBe(true);
    });

    it("rejeita periodo invertido", () => {
      expect(
        auditLogFiltersSchema.safeParse({
          dateFrom:
            "2026-12-05T12:00:00Z",
          dateTo:
            "2026-12-01T12:00:00Z",
        }).success
      ).toBe(false);
    });

    it("aceita somente a data inicial", () => {
      expect(
        auditLogFiltersSchema.safeParse({
          dateFrom:
            "2026-12-01T00:00:00Z",
        }).success
      ).toBe(true);
    });

    it("aceita somente a data final", () => {
      expect(
        auditLogFiltersSchema.safeParse({
          dateTo:
            "2026-12-05T23:59:59Z",
        }).success
      ).toBe(true);
    });

    it.each([
      "invalid-date",
      "05/12/2026",
      "2026-12-05",
      "2026-12-05T12:00:00",
    ])("rejeita data invalida: %s", (dateFrom) => {
      expect(
        auditLogFiltersSchema.safeParse({
          dateFrom,
        }).success
      ).toBe(false);
    });

    it("rejeita campos desconhecidos", () => {
      expect(
        auditLogFiltersSchema.safeParse({
          page: 1,
          unknownField: "value",
        }).success
      ).toBe(false);
    });

    it("rejeita entrada nula", () => {
      expect(
        auditLogFiltersSchema.safeParse(null)
          .success
      ).toBe(false);
    });

    it("rejeita entrada em formato de array", () => {
      expect(
        auditLogFiltersSchema.safeParse([])
          .success
      ).toBe(false);
    });

    it("aceita todos os filtros combinados", () => {
      const input = {
        action: "AUTH_LOGIN_SUCCESS",
        entityType: "AUTH",
        actorId: validId,
        entityId: validId,
        dateFrom:
          "2026-12-01T00:00:00Z",
        dateTo:
          "2026-12-05T23:59:59Z",
        page: 2,
        pageSize: 50,
      };

      expect(
        auditLogFiltersSchema.parse(input)
      ).toEqual(input);
    });
  });

  describe("auditLogIdSchema", () => {
    it("aceita UUID valido", () => {
      expect(
        auditLogIdSchema.parse(validId)
      ).toBe(validId);
    });

    it.each([
      "",
      "invalid-uuid",
      "123",
      null,
      undefined,
      123,
      {},
    ])("rejeita identificador invalido: %s", (id) => {
      expect(
        auditLogIdSchema.safeParse(id).success
      ).toBe(false);
    });
  });
});
