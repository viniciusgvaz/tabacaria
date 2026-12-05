
import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

vi.mock("server-only", () => ({}));

vi.mock("@/modules/audit/audit.service", () => ({
  safeCreateAuditLog: vi.fn().mockResolvedValue(true),
}));

vi.mock("../../src/lib/auth/session", () => ({
  getAuthenticatedUser: vi.fn(),
}));

import { NextResponse } from "next/server";

import {
  getAuthenticatedUser,
} from "../../src/lib/auth/session";

import {
  withApiAuthentication,
  withApiPermission,
  withApiAllPermissions,
  withApiAnyPermission,
  handleApiError,
} from "../../src/lib/auth/api-guard";

import {
  AuthorizationError,
} from "../../src/lib/auth/authorization";

import {
  PERMISSIONS,
} from "../../src/lib/auth/permissions";

const mockGetUser = vi.mocked(getAuthenticatedUser);

const adminUser = {
  id: "admin-test",
  supabaseId: "supabase-admin-test",
  email: "admin@example.com",
  name: "Administrador Teste",
  role: "ADMIN" as const,
  active: true,
};

const employeeUser = {
  ...adminUser,
  id: "employee-test",
  supabaseId: "supabase-employee-test",
  email: "employee@example.com",
  name: "Funcionario Teste",
  role: "EMPLOYEE" as const,
};

const handler = vi.fn(async () =>
  NextResponse.json({
    success: true,
  })
);

describe("API Guard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetUser.mockReset();
  });

  describe("withApiAuthentication", () => {
    it("deve permitir administrador autenticado", async () => {
      mockGetUser.mockResolvedValue(adminUser);

      const response =
        await withApiAuthentication(handler);

      expect(response.status).toBe(200);
      expect(handler).toHaveBeenCalledWith(adminUser);
    });

    it("deve permitir funcionario autenticado", async () => {
      mockGetUser.mockResolvedValue(employeeUser);

      const response =
        await withApiAuthentication(handler);

      expect(response.status).toBe(200);
      expect(handler).toHaveBeenCalledWith(employeeUser);
    });

    it("deve retornar 401 sem autenticacao", async () => {
      mockGetUser.mockResolvedValue(null);

      const response =
        await withApiAuthentication(handler);

      expect(response.status).toBe(401);

      expect(await response.json()).toMatchObject({
        success: false,
        code: "UNAUTHORIZED",
      });

      expect(handler).not.toHaveBeenCalled();
    });

    it("deve bloquear usuario inativo", async () => {
      mockGetUser.mockResolvedValue({
        ...employeeUser,
        active: false,
      });

      const response =
        await withApiAuthentication(handler);

      expect(response.status).toBe(401);
      expect(handler).not.toHaveBeenCalled();
    });
  });

  describe("withApiPermission", () => {
    it("deve permitir administrador cadastrar produtos", async () => {
      mockGetUser.mockResolvedValue(adminUser);

      const response = await withApiPermission(
        PERMISSIONS.PRODUCTS_CREATE,
        handler
      );

      expect(response.status).toBe(200);
      expect(handler).toHaveBeenCalledOnce();
    });

    it("deve permitir funcionario consultar pedidos", async () => {
      mockGetUser.mockResolvedValue(employeeUser);

      const response = await withApiPermission(
        PERMISSIONS.ORDERS_VIEW,
        handler
      );

      expect(response.status).toBe(200);
      expect(handler).toHaveBeenCalledOnce();
    });

    it("deve impedir funcionario de cadastrar produtos", async () => {
      mockGetUser.mockResolvedValue(employeeUser);

      const response = await withApiPermission(
        PERMISSIONS.PRODUCTS_CREATE,
        handler
      );

      expect(response.status).toBe(403);

      expect(await response.json()).toMatchObject({
        success: false,
        code: "FORBIDDEN",
      });

      expect(handler).not.toHaveBeenCalled();
    });

    it("deve bloquear visitante", async () => {
      mockGetUser.mockResolvedValue(null);

      const response = await withApiPermission(
        PERMISSIONS.ORDERS_VIEW,
        handler
      );

      expect(response.status).toBe(401);
      expect(handler).not.toHaveBeenCalled();
    });
  });

  describe("withApiAllPermissions", () => {
    it("deve permitir quando possui todas", async () => {
      mockGetUser.mockResolvedValue(employeeUser);

      const response = await withApiAllPermissions(
        [
          PERMISSIONS.ORDERS_VIEW,
          PERMISSIONS.ORDERS_CONFIRM,
        ],
        handler
      );

      expect(response.status).toBe(200);
    });

    it("deve negar quando falta uma permissao", async () => {
      mockGetUser.mockResolvedValue(employeeUser);

      const response = await withApiAllPermissions(
        [
          PERMISSIONS.ORDERS_VIEW,
          PERMISSIONS.USERS_MANAGE,
        ],
        handler
      );

      expect(response.status).toBe(403);
      expect(handler).not.toHaveBeenCalled();
    });

    it("deve negar lista vazia", async () => {
      mockGetUser.mockResolvedValue(adminUser);

      const response = await withApiAllPermissions(
        [],
        handler
      );

      expect(response.status).toBe(403);
      expect(handler).not.toHaveBeenCalled();
    });
  });

  describe("withApiAnyPermission", () => {
    it("deve permitir quando possui uma permissao", async () => {
      mockGetUser.mockResolvedValue(employeeUser);

      const response = await withApiAnyPermission(
        [
          PERMISSIONS.ORDERS_VIEW,
          PERMISSIONS.USERS_MANAGE,
        ],
        handler
      );

      expect(response.status).toBe(200);
    });

    it("deve negar quando nao possui nenhuma", async () => {
      mockGetUser.mockResolvedValue(employeeUser);

      const response = await withApiAnyPermission(
        [
          PERMISSIONS.FINANCIAL_VIEW,
          PERMISSIONS.USERS_MANAGE,
        ],
        handler
      );

      expect(response.status).toBe(403);
      expect(handler).not.toHaveBeenCalled();
    });

    it("deve negar lista vazia", async () => {
      mockGetUser.mockResolvedValue(adminUser);

      const response = await withApiAnyPermission(
        [],
        handler
      );

      expect(response.status).toBe(403);
      expect(handler).not.toHaveBeenCalled();
    });
  });

  describe("Cache-Control", () => {
    it("deve impedir cache de respostas autorizadas", async () => {
      mockGetUser.mockResolvedValue(adminUser);

      const response =
        await withApiAuthentication(handler);

      expect(
        response.headers.get("Cache-Control")
      ).toBe("private, no-store");
    });

    it("deve impedir cache de respostas 401", async () => {
      mockGetUser.mockResolvedValue(null);

      const response =
        await withApiAuthentication(handler);

      expect(
        response.headers.get("Cache-Control")
      ).toBe("private, no-store");
    });

    it("deve impedir cache de respostas 403", async () => {
      mockGetUser.mockResolvedValue(employeeUser);

      const response = await withApiPermission(
        PERMISSIONS.USERS_MANAGE,
        handler
      );

      expect(
        response.headers.get("Cache-Control")
      ).toBe("private, no-store");
    });
  });

  describe("Tratamento de erros", () => {
    it("deve retornar erro 401 padronizado", async () => {
      const response = handleApiError(
        new AuthorizationError(
          401,
          "Autenticacao necessaria."
        )
      );

      expect(response.status).toBe(401);

      expect(await response.json()).toMatchObject({
        success: false,
        code: "UNAUTHORIZED",
      });
    });

    it("deve retornar erro 403 padronizado", async () => {
      const response = handleApiError(
        new AuthorizationError(
          403,
          "Permissao insuficiente."
        )
      );

      expect(response.status).toBe(403);

      expect(await response.json()).toMatchObject({
        success: false,
        code: "FORBIDDEN",
      });
    });

    it("deve ocultar detalhes de erros internos", async () => {
      const consoleSpy = vi
        .spyOn(console, "error")
        .mockImplementation(() => {});

      try {
        const response = handleApiError(
          new Error("Detalhe interno confidencial")
        );

        expect(response.status).toBe(500);

        const body = await response.json();

        expect(body).toMatchObject({
          success: false,
          code: "INTERNAL_SERVER_ERROR",
          message: "Erro interno do servidor.",
        });

        expect(JSON.stringify(body)).not.toContain(
          "Detalhe interno confidencial"
        );

        expect(
          response.headers.get("Cache-Control")
        ).toBe("private, no-store");
      } finally {
        consoleSpy.mockRestore();
      }
    });

    it("deve tratar falha na consulta da sessao", async () => {
      const consoleSpy = vi
        .spyOn(console, "error")
        .mockImplementation(() => {});

      try {
        mockGetUser.mockRejectedValue(
          new Error("Database unavailable")
        );

        const response =
          await withApiAuthentication(handler);

        expect(response.status).toBe(500);
        expect(handler).not.toHaveBeenCalled();
      } finally {
        consoleSpy.mockRestore();
      }
    });

    it("deve tratar falha durante a operacao", async () => {
      const consoleSpy = vi
        .spyOn(console, "error")
        .mockImplementation(() => {});

      try {
        mockGetUser.mockResolvedValue(adminUser);

        const failingHandler = vi.fn(async () => {
          throw new Error("Operation failed");
        });

        const response =
          await withApiAuthentication(failingHandler);

        expect(response.status).toBe(500);
        expect(failingHandler).toHaveBeenCalledOnce();
      } finally {
        consoleSpy.mockRestore();
      }
    });
  });
});
