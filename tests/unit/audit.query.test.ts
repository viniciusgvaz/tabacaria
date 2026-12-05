
import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { ZodError } from "zod";

vi.mock("server-only", () => ({}));

vi.mock("@/lib/prisma", () => ({
  prisma: {
    auditLog: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      count: vi.fn(),
    },
    $transaction: vi.fn(),
  },
}));

vi.mock("@/lib/auth/authorization", () => ({
  requirePermission: vi.fn(),
}));

import { prisma } from "@/lib/prisma";

import {
  requirePermission,
} from "@/lib/auth/authorization";

import {
  PERMISSIONS,
} from "@/lib/auth/permissions";

import {
  listAuditLogs,
  getAuditLogById,
} from "@/modules/audit/audit.query";

const mockFindMany = vi.mocked(
  prisma.auditLog.findMany
);

const mockFindUnique = vi.mocked(
  prisma.auditLog.findUnique
);

const mockCount = vi.mocked(
  prisma.auditLog.count
);

const mockTransaction = vi.mocked(
  prisma.$transaction
);

const mockPermission = vi.mocked(
  requirePermission
);

const actorId =
  "11111111-1111-4111-8111-111111111111";

const logId =
  "22222222-2222-4222-8222-222222222222";

const admin = {
  id: actorId,
  supabaseId:
    "33333333-3333-4333-8333-333333333333",
  name: "Administrador Teste",
  email: "admin@example.com",
  role: "ADMIN" as const,
  active: true,
};

const auditLog = {
  id: logId,
  actorId,
  action: "AUTH_LOGIN_SUCCESS",
  entityType: "AUTH",
  entityId: actorId,
  redactedChanges: {
    role: "ADMIN",
    method: "PASSWORD",
    status: "SUCCESS",
  },
  createdAt: new Date(
    "2026-12-05T12:00:00.000Z"
  ),
  actor: {
    id: actorId,
    name: "Administrador Teste",
    role: "ADMIN" as const,
  },
};

describe("Audit Query", () => {
  beforeEach(() => {
    vi.resetAllMocks();

    mockPermission.mockResolvedValue(admin);

    mockFindMany.mockResolvedValue([auditLog]);

    mockFindUnique.mockResolvedValue(auditLog);

    mockCount.mockResolvedValue(1);

    mockTransaction.mockResolvedValue([
      [auditLog],
      1,
    ]);
  });

  describe("listAuditLogs", () => {
    it("exige permissao de auditoria", async () => {
      await listAuditLogs();

      expect(mockPermission).toHaveBeenCalledWith(
        PERMISSIONS.AUDIT_LOGS_VIEW
      );
    });

    it("nega consulta sem autorizacao", async () => {
      mockPermission.mockRejectedValueOnce(
        new Error("Acesso negado")
      );

      await expect(
        listAuditLogs()
      ).rejects.toThrow("Acesso negado");

      expect(mockFindMany).not.toHaveBeenCalled();
      expect(mockCount).not.toHaveBeenCalled();
      expect(mockTransaction).not.toHaveBeenCalled();
    });

    it("valida autorizacao antes dos filtros", async () => {
      mockPermission.mockRejectedValueOnce(
        new Error("Acesso negado")
      );

      await expect(
        listAuditLogs({
          page: -1,
        })
      ).rejects.toThrow("Acesso negado");

      expect(mockFindMany).not.toHaveBeenCalled();
    });

    it("retorna registros existentes", async () => {
      const result = await listAuditLogs();

      expect(result.items).toEqual([
        auditLog,
      ]);

      expect(result.pagination.total).toBe(1);
    });

    it("utiliza paginacao padrao", async () => {
      await listAuditLogs();

      expect(mockFindMany).toHaveBeenCalledWith(
        expect.objectContaining({
          skip: 0,
          take: 20,
        })
      );
    });

    it("calcula corretamente o offset", async () => {
      await listAuditLogs({
        page: 3,
        pageSize: 10,
      });

      expect(mockFindMany).toHaveBeenCalledWith(
        expect.objectContaining({
          skip: 20,
          take: 10,
        })
      );
    });

    it("filtra por evento", async () => {
      await listAuditLogs({
        action: "AUTH_ACCESS_DENIED",
      });

      expect(mockFindMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            action: "AUTH_ACCESS_DENIED",
          },
        })
      );
    });

    it("filtra por tipo de entidade", async () => {
      await listAuditLogs({
        entityType: "AUTH",
      });

      expect(mockFindMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            entityType: "AUTH",
          },
        })
      );
    });

    it("filtra por responsavel", async () => {
      await listAuditLogs({
        actorId,
      });

      expect(mockFindMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            actorId,
          },
        })
      );
    });

    it("filtra por identificador da entidade", async () => {
      await listAuditLogs({
        entityId: actorId,
      });

      expect(mockFindMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            entityId: actorId,
          },
        })
      );
    });

    it("filtra por periodo", async () => {
      const dateFrom =
        "2026-12-01T00:00:00Z";

      const dateTo =
        "2026-12-05T23:59:59Z";

      await listAuditLogs({
        dateFrom,
        dateTo,
      });

      expect(mockFindMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            createdAt: {
              gte: new Date(dateFrom),
              lte: new Date(dateTo),
            },
          },
        })
      );
    });

    it("combina filtros corretamente", async () => {
      await listAuditLogs({
        action: "AUTH_LOGIN_SUCCESS",
        entityType: "AUTH",
        actorId,
      });

      const expectedWhere = {
        action: "AUTH_LOGIN_SUCCESS",
        entityType: "AUTH",
        actorId,
      };

      expect(mockFindMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expectedWhere,
        })
      );

      expect(mockCount).toHaveBeenCalledWith({
        where: expectedWhere,
      });
    });

    it("utiliza ordenacao deterministica", async () => {
      await listAuditLogs();

      expect(mockFindMany).toHaveBeenCalledWith(
        expect.objectContaining({
          orderBy: [
            { createdAt: "desc" },
            { id: "desc" },
          ],
        })
      );
    });

    it("utiliza transacao RepeatableRead", async () => {
      await listAuditLogs();

      expect(mockTransaction).toHaveBeenCalledWith(
        expect.any(Array),
        {
          isolationLevel: "RepeatableRead",
        }
      );
    });

    it("calcula os metadados de paginacao", async () => {
      mockTransaction.mockResolvedValueOnce([
        [auditLog],
        45,
      ]);

      const result = await listAuditLogs({
        page: 2,
        pageSize: 20,
      });

      expect(result.pagination).toEqual({
        page: 2,
        pageSize: 20,
        total: 45,
        totalPages: 3,
        hasNextPage: true,
        hasPreviousPage: true,
      });
    });

    it("retorna lista vazia corretamente", async () => {
      mockTransaction.mockResolvedValueOnce([
        [],
        0,
      ]);

      const result = await listAuditLogs();

      expect(result.items).toEqual([]);

      expect(result.pagination).toEqual({
        page: 1,
        pageSize: 20,
        total: 0,
        totalPages: 0,
        hasNextPage: false,
        hasPreviousPage: false,
      });
    });

    it("rejeita filtros invalidos", async () => {
      await expect(
        listAuditLogs({
          pageSize: 101,
        })
      ).rejects.toBeInstanceOf(ZodError);

      expect(mockFindMany).not.toHaveBeenCalled();
      expect(mockTransaction).not.toHaveBeenCalled();
    });

    it("seleciona somente dados permitidos do responsavel", async () => {
      await listAuditLogs();

      expect(mockFindMany).toHaveBeenCalledWith(
        expect.objectContaining({
          select: expect.objectContaining({
            actor: {
              select: {
                id: true,
                name: true,
                role: true,
              },
            },
          }),
        })
      );
    });

    it("propaga falhas de consulta", async () => {
      mockTransaction.mockRejectedValueOnce(
        new Error("Database unavailable")
      );

      await expect(
        listAuditLogs()
      ).rejects.toThrow(
        "Database unavailable"
      );
    });
  });

  describe("getAuditLogById", () => {
    it("exige permissao de auditoria", async () => {
      await getAuditLogById(logId);

      expect(mockPermission).toHaveBeenCalledWith(
        PERMISSIONS.AUDIT_LOGS_VIEW
      );
    });

    it("consulta registro pelo identificador", async () => {
      const result =
        await getAuditLogById(logId);

      expect(mockFindUnique).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            id: logId,
          },
        })
      );

      expect(result).toEqual(auditLog);
    });

    it("retorna null para registro inexistente", async () => {
      mockFindUnique.mockResolvedValueOnce(
        null
      );

      await expect(
        getAuditLogById(logId)
      ).resolves.toBeNull();
    });

    it("rejeita identificador invalido", async () => {
      await expect(
        getAuditLogById("invalid-uuid")
      ).rejects.toBeInstanceOf(ZodError);

      expect(mockFindUnique).not.toHaveBeenCalled();
    });

    it("nega consulta individual sem permissao", async () => {
      mockPermission.mockRejectedValueOnce(
        new Error("Acesso negado")
      );

      await expect(
        getAuditLogById(logId)
      ).rejects.toThrow("Acesso negado");

      expect(mockFindUnique).not.toHaveBeenCalled();
    });

    it("propaga falha na consulta individual", async () => {
      mockFindUnique.mockRejectedValueOnce(
        new Error("Database unavailable")
      );

      await expect(
        getAuditLogById(logId)
      ).rejects.toThrow(
        "Database unavailable"
      );
    });
  });
});
