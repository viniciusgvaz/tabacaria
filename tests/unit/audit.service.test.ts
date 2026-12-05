
import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

vi.mock("server-only", () => ({}));

vi.mock("@/lib/prisma", () => ({
  prisma: {
    auditLog: {
      create: vi.fn(),
    },
  },
}));
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

import {
  createAuditLog,
  safeCreateAuditLog,
  AuditValidationError,
} from "@/modules/audit/audit.service";

import {
  AUDIT_ACTIONS,
  AUDIT_ENTITIES,
  type AuditAction,
  type AuditEntity,
  type CreateAuditLogInput,
} from "@/modules/audit/audit.types";

const mockCreate = vi.mocked(
  prisma.auditLog.create
);

const actorId =
  "11111111-1111-4111-8111-111111111111";

const logId =
  "22222222-2222-4222-8222-222222222222";

const createdAt = new Date(
  "2026-12-05T12:00:00.000Z"
);

const validInput: CreateAuditLogInput = {
  actorId,
  action: AUDIT_ACTIONS.AUTH_LOGIN_SUCCESS,
  entityType: AUDIT_ENTITIES.AUTH,
  entityId: actorId,
  changes: {
    role: "ADMIN",
    method: "PASSWORD",
    status: "SUCCESS",
  },
};

const savedLog = {
  id: logId,
  actorId,
  action: AUDIT_ACTIONS.AUTH_LOGIN_SUCCESS,
  entityType: AUDIT_ENTITIES.AUTH,
  entityId: actorId,
  redactedChanges: {
    role: "ADMIN",
    method: "PASSWORD",
    status: "SUCCESS",
  },
  createdAt,
};

describe("Audit Service", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mockCreate.mockResolvedValue(savedLog);
  });

  describe("createAuditLog", () => {
    it("persiste um registro valido", async () => {
      const result =
        await createAuditLog(validInput);

      expect(mockCreate).toHaveBeenCalledOnce();

      expect(result.id).toBe(logId);
      expect(result.action).toBe(
        "AUTH_LOGIN_SUCCESS"
      );
    });

    it("envia os campos corretos ao Prisma", async () => {
      await createAuditLog(validInput);

      expect(mockCreate).toHaveBeenCalledWith({
        data: {
          actorId,
          action: "AUTH_LOGIN_SUCCESS",
          entityType: "AUTH",
          entityId: actorId,
          redactedChanges: {
            role: "ADMIN",
            method: "PASSWORD",
            status: "SUCCESS",
          },
        },
        select: {
          id: true,
          actorId: true,
          action: true,
          entityType: true,
          entityId: true,
          createdAt: true,
        },
      });
    });

    it("aceita eventos anonimos", async () => {
      await createAuditLog({
        action: AUDIT_ACTIONS.AUTH_LOGIN_FAILED,
        entityType: AUDIT_ENTITIES.AUTH,
        changes: {
          reason: "INVALID_CREDENTIALS",
          method: "PASSWORD",
          status: "FAILED",
        },
      });

      expect(mockCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            actorId: null,
            entityId: null,
          }),
        })
      );
    });

    it("aceita identificadores explicitamente nulos", async () => {
      await createAuditLog({
        ...validInput,
        actorId: null,
        entityId: null,
      });

      expect(mockCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            actorId: null,
            entityId: null,
          }),
        })
      );
    });

    it("rejeita evento invalido", async () => {
      await expect(
        createAuditLog({
          ...validInput,
          action:
            "INVALID_ACTION" as AuditAction,
        })
      ).rejects.toBeInstanceOf(
        AuditValidationError
      );

      expect(mockCreate).not.toHaveBeenCalled();
    });

    it("rejeita entidade invalida", async () => {
      await expect(
        createAuditLog({
          ...validInput,
          entityType:
            "INVALID_ENTITY" as AuditEntity,
        })
      ).rejects.toBeInstanceOf(
        AuditValidationError
      );

      expect(mockCreate).not.toHaveBeenCalled();
    });

    it("rejeita entidade incompativel com autenticacao", async () => {
      await expect(
        createAuditLog({
          ...validInput,
          entityType: AUDIT_ENTITIES.PRODUCT,
        })
      ).rejects.toBeInstanceOf(
        AuditValidationError
      );

      expect(mockCreate).not.toHaveBeenCalled();
    });

    it.each([
      "",
      "invalid-uuid",
      "123",
      "teste@example.com",
    ])("rejeita actorId invalido: %s", async (id) => {
      await expect(
        createAuditLog({
          ...validInput,
          actorId: id,
        })
      ).rejects.toBeInstanceOf(
        AuditValidationError
      );

      expect(mockCreate).not.toHaveBeenCalled();
    });

    it.each([
      "",
      "invalid-uuid",
      "123",
    ])("rejeita entityId invalido: %s", async (id) => {
      await expect(
        createAuditLog({
          ...validInput,
          entityId: id,
        })
      ).rejects.toBeInstanceOf(
        AuditValidationError
      );

      expect(mockCreate).not.toHaveBeenCalled();
    });

    it("remove informacoes sensiveis antes da persistencia", async () => {
      await createAuditLog({
        ...validInput,
        changes: {
          role: "ADMIN",
          method: "PASSWORD",
          status: "SUCCESS",
          password: "senha-ficticia",
          accessToken: "token-ficticio",
          email: "teste@example.com",
          secret: "segredo-ficticio",
        },
      });

      expect(mockCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            redactedChanges: {
              role: "ADMIN",
              method: "PASSWORD",
              status: "SUCCESS",
            },
          }),
        })
      );

      const payload = JSON.stringify(
        mockCreate.mock.calls
      );

      expect(payload).not.toContain(
        "senha-ficticia"
      );

      expect(payload).not.toContain(
        "token-ficticio"
      );

      expect(payload).not.toContain(
        "teste@example.com"
      );

      expect(payload).not.toContain(
        "segredo-ficticio"
      );
    });

    it("aceita ausencia de metadados", async () => {
      await createAuditLog({
        action: AUDIT_ACTIONS.AUTH_LOGOUT,
        entityType: AUDIT_ENTITIES.AUTH,
        actorId,
      });

      expect(mockCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            redactedChanges: {},
          }),
        })
      );
    });

    it("propaga falhas de persistencia", async () => {
      mockCreate.mockRejectedValueOnce(
        new Error("Database unavailable")
      );

      await expect(
        createAuditLog(validInput)
      ).rejects.toThrow(
        "Database unavailable"
      );
    });

    
it("utiliza o cliente transacional informado", async () => {
  const transactionCreate = vi
    .fn()
    .mockResolvedValue(savedLog);

  const transactionClient = {
    auditLog: {
      create: transactionCreate,
    },
  } as unknown as Pick<
    Prisma.TransactionClient,
    "auditLog"
  >;

  await createAuditLog(
    validInput,
    transactionClient
  );

  expect(
    transactionCreate
  ).toHaveBeenCalledOnce();

  expect(
    mockCreate
  ).not.toHaveBeenCalled();
});


  describe("safeCreateAuditLog", () => {
    it("retorna true quando persiste com sucesso", async () => {
      await expect(
        safeCreateAuditLog(validInput)
      ).resolves.toBe(true);

      expect(mockCreate).toHaveBeenCalledOnce();
    });

    it("retorna false quando a persistencia falha", async () => {
      const consoleSpy = vi
        .spyOn(console, "error")
        .mockImplementation(() => {});

      try {
        mockCreate.mockRejectedValueOnce(
          new Error("Database unavailable")
        );

        await expect(
          safeCreateAuditLog(validInput)
        ).resolves.toBe(false);

        expect(
          consoleSpy
        ).toHaveBeenCalledOnce();
      } finally {
        consoleSpy.mockRestore();
      }
    });

    it("trata erros de validacao sem interromper o fluxo", async () => {
      const consoleSpy = vi
        .spyOn(console, "error")
        .mockImplementation(() => {});

      try {
        await expect(
          safeCreateAuditLog({
            ...validInput,
            action:
              "INVALID_ACTION" as AuditAction,
          })
        ).resolves.toBe(false);

        expect(
          mockCreate
        ).not.toHaveBeenCalled();

        expect(consoleSpy).toHaveBeenCalledWith(
          "[AUDIT] Falha ao registrar evento.",
          {
            action: "INVALID_ACTION",
            errorType: "VALIDATION_ERROR",
          }
        );
      } finally {
        consoleSpy.mockRestore();
      }
    });

    it("nao expoe detalhes sensiveis de excecoes", async () => {
      const consoleSpy = vi
        .spyOn(console, "error")
        .mockImplementation(() => {});

      try {
        mockCreate.mockRejectedValueOnce(
          new Error(
            "password=segredo-ficticio"
          )
        );

        await expect(
          safeCreateAuditLog(validInput)
        ).resolves.toBe(false);

        const output = JSON.stringify(
          consoleSpy.mock.calls
        );

        expect(output).not.toContain(
          "segredo-ficticio"
        );

        expect(output).toContain(
          "PERSISTENCE_ERROR"
        );
      } finally {
        consoleSpy.mockRestore();
      }
    });
  });
});
});