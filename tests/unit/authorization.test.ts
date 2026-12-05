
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

import {
  getAuthenticatedUser,
} from "../../src/lib/auth/session";

import {
  AuthorizationError,
  requireAuthenticatedUser,
  requirePermission,
  requireAllPermissions,
  requireAnyPermission,
} from "../../src/lib/auth/authorization";

import {
  PERMISSIONS,
} from "../../src/lib/auth/permissions";

const mockGetAuthenticatedUser = vi.mocked(
  getAuthenticatedUser
);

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

describe("Server Authorization", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe("requireAuthenticatedUser", () => {
    it("deve permitir administrador ativo", async () => {
      mockGetAuthenticatedUser.mockResolvedValue(
        adminUser
      );

      await expect(
        requireAuthenticatedUser()
      ).resolves.toEqual(adminUser);
    });

    it("deve permitir funcionario ativo", async () => {
      mockGetAuthenticatedUser.mockResolvedValue(
        employeeUser
      );

      await expect(
        requireAuthenticatedUser()
      ).resolves.toEqual(employeeUser);
    });

    it("deve negar usuario nao autenticado", async () => {
      mockGetAuthenticatedUser.mockResolvedValue(null);

      await expect(
        requireAuthenticatedUser()
      ).rejects.toMatchObject({
        name: "AuthorizationError",
        status: 401,
      });
    });

    it("deve negar usuario inativo", async () => {
      mockGetAuthenticatedUser.mockResolvedValue({
        ...adminUser,
        active: false,
      });

      await expect(
        requireAuthenticatedUser()
      ).rejects.toMatchObject({
        status: 401,
      });
    });
  });

  describe("requirePermission", () => {
    it("deve permitir administrador cadastrar produtos", async () => {
      mockGetAuthenticatedUser.mockResolvedValue(
        adminUser
      );

      await expect(
        requirePermission(PERMISSIONS.PRODUCTS_CREATE)
      ).resolves.toEqual(adminUser);
    });

    it("deve permitir funcionario visualizar pedidos", async () => {
      mockGetAuthenticatedUser.mockResolvedValue(
        employeeUser
      );

      await expect(
        requirePermission(PERMISSIONS.ORDERS_VIEW)
      ).resolves.toEqual(employeeUser);
    });

    it("deve impedir funcionario de cadastrar produtos", async () => {
      mockGetAuthenticatedUser.mockResolvedValue(
        employeeUser
      );

      await expect(
        requirePermission(PERMISSIONS.PRODUCTS_CREATE)
      ).rejects.toMatchObject({
        status: 403,
      });
    });

    it("deve impedir funcionario de ajustar estoque", async () => {
      mockGetAuthenticatedUser.mockResolvedValue(
        employeeUser
      );

      await expect(
        requirePermission(PERMISSIONS.INVENTORY_ADJUST)
      ).rejects.toMatchObject({
        status: 403,
      });
    });

    it("deve impedir acesso financeiro do funcionario", async () => {
      mockGetAuthenticatedUser.mockResolvedValue(
        employeeUser
      );

      await expect(
        requirePermission(PERMISSIONS.FINANCIAL_VIEW)
      ).rejects.toMatchObject({
        status: 403,
      });
    });

    it("deve impedir acesso sem autenticacao", async () => {
      mockGetAuthenticatedUser.mockResolvedValue(null);

      await expect(
        requirePermission(PERMISSIONS.ORDERS_VIEW)
      ).rejects.toMatchObject({
        status: 401,
      });
    });
  });

  describe("requireAllPermissions", () => {
    it("deve permitir quando possui todas", async () => {
      mockGetAuthenticatedUser.mockResolvedValue(
        employeeUser
      );

      await expect(
        requireAllPermissions([
          PERMISSIONS.ORDERS_VIEW,
          PERMISSIONS.ORDERS_CONFIRM,
        ])
      ).resolves.toEqual(employeeUser);
    });

    it("deve negar quando falta uma permissao", async () => {
      mockGetAuthenticatedUser.mockResolvedValue(
        employeeUser
      );

      await expect(
        requireAllPermissions([
          PERMISSIONS.ORDERS_VIEW,
          PERMISSIONS.USERS_MANAGE,
        ])
      ).rejects.toMatchObject({
        status: 403,
      });
    });

    it("deve negar lista vazia", async () => {
      mockGetAuthenticatedUser.mockResolvedValue(
        adminUser
      );

      await expect(
        requireAllPermissions([])
      ).rejects.toMatchObject({
        status: 403,
      });
    });
  });

  describe("requireAnyPermission", () => {
    it("deve permitir quando possui uma permissao", async () => {
      mockGetAuthenticatedUser.mockResolvedValue(
        employeeUser
      );

      await expect(
        requireAnyPermission([
          PERMISSIONS.ORDERS_VIEW,
          PERMISSIONS.USERS_MANAGE,
        ])
      ).resolves.toEqual(employeeUser);
    });

    it("deve negar quando nao possui nenhuma", async () => {
      mockGetAuthenticatedUser.mockResolvedValue(
        employeeUser
      );

      await expect(
        requireAnyPermission([
          PERMISSIONS.USERS_MANAGE,
          PERMISSIONS.FINANCIAL_VIEW,
        ])
      ).rejects.toMatchObject({
        status: 403,
      });
    });

    it("deve negar lista vazia", async () => {
      mockGetAuthenticatedUser.mockResolvedValue(
        adminUser
      );

      await expect(
        requireAnyPermission([])
      ).rejects.toMatchObject({
        status: 403,
      });
    });
  });

  describe("AuthorizationError", () => {
    it("deve representar corretamente um erro 401", () => {
      const error = new AuthorizationError(
        401,
        "Autenticacao necessaria."
      );

      expect(error.name).toBe("AuthorizationError");
      expect(error.status).toBe(401);
      expect(error.message).toBe(
        "Autenticacao necessaria."
      );
      expect(error).toBeInstanceOf(Error);
    });

    it("deve representar corretamente um erro 403", () => {
      const error = new AuthorizationError(
        403,
        "Acesso negado."
      );

      expect(error.status).toBe(403);
      expect(error.message).toBe("Acesso negado.");
    });
  });
});
