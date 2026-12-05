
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

vi.mock("next/navigation", () => ({
  redirect: vi.fn((path: string) => {
    throw new Error(`REDIRECT:${path}`);
  }),
}));

vi.mock("../../src/lib/auth/session", () => ({
  getAuthenticatedUser: vi.fn(),
}));

import { redirect } from "next/navigation";

import {
  getAuthenticatedUser,
} from "../../src/lib/auth/session";

import {
  requirePageAuthentication,
  requirePagePermission,
  requirePageAllPermissions,
  requirePageAnyPermission,
} from "../../src/lib/auth/page-guard";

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

describe("Page Guard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetUser.mockReset();
  });

  describe("requirePageAuthentication", () => {
    it("deve permitir administrador autenticado", async () => {
      mockGetUser.mockResolvedValue(adminUser);

      await expect(
        requirePageAuthentication()
      ).resolves.toEqual(adminUser);

      expect(redirect).not.toHaveBeenCalled();
    });

    it("deve permitir funcionario autenticado", async () => {
      mockGetUser.mockResolvedValue(employeeUser);

      await expect(
        requirePageAuthentication()
      ).resolves.toEqual(employeeUser);
    });

    it("deve redirecionar visitante para login", async () => {
      mockGetUser.mockResolvedValue(null);

      await expect(
        requirePageAuthentication()
      ).rejects.toThrow("REDIRECT:/auth/login");

      expect(redirect).toHaveBeenCalledWith(
        "/auth/login"
      );
    });

    it("deve redirecionar usuario inativo", async () => {
      mockGetUser.mockResolvedValue({
        ...employeeUser,
        active: false,
      });

      await expect(
        requirePageAuthentication()
      ).rejects.toThrow("REDIRECT:/auth/login");
    });
  });

  describe("requirePagePermission", () => {
    it("deve permitir administrador acessar financeiro", async () => {
      mockGetUser.mockResolvedValue(adminUser);

      await expect(
        requirePagePermission(
          PERMISSIONS.FINANCIAL_VIEW
        )
      ).resolves.toEqual(adminUser);
    });

    it("deve permitir funcionario acessar dashboard", async () => {
      mockGetUser.mockResolvedValue(employeeUser);

      await expect(
        requirePagePermission(
          PERMISSIONS.DASHBOARD_VIEW
        )
      ).resolves.toEqual(employeeUser);
    });

    it("deve negar acesso financeiro ao funcionario", async () => {
      mockGetUser.mockResolvedValue(employeeUser);

      await expect(
        requirePagePermission(
          PERMISSIONS.FINANCIAL_VIEW
        )
      ).rejects.toThrow(
        "REDIRECT:/auth/access-denied"
      );

      expect(redirect).toHaveBeenCalledWith(
        "/auth/access-denied"
      );
    });

    it("deve redirecionar visitante para login", async () => {
      mockGetUser.mockResolvedValue(null);

      await expect(
        requirePagePermission(
          PERMISSIONS.ORDERS_VIEW
        )
      ).rejects.toThrow("REDIRECT:/auth/login");
    });
  });

  describe("requirePageAllPermissions", () => {
    it("deve permitir quando possui todas as permissoes", async () => {
      mockGetUser.mockResolvedValue(employeeUser);

      await expect(
        requirePageAllPermissions([
          PERMISSIONS.ORDERS_VIEW,
          PERMISSIONS.ORDERS_CONFIRM,
        ])
      ).resolves.toEqual(employeeUser);
    });

    it("deve negar quando falta uma permissao", async () => {
      mockGetUser.mockResolvedValue(employeeUser);

      await expect(
        requirePageAllPermissions([
          PERMISSIONS.ORDERS_VIEW,
          PERMISSIONS.USERS_MANAGE,
        ])
      ).rejects.toThrow(
        "REDIRECT:/auth/access-denied"
      );
    });

    it("deve negar lista vazia", async () => {
      mockGetUser.mockResolvedValue(adminUser);

      await expect(
        requirePageAllPermissions([])
      ).rejects.toThrow(
        "REDIRECT:/auth/access-denied"
      );
    });
  });

  describe("requirePageAnyPermission", () => {
    it("deve permitir quando possui uma permissao", async () => {
      mockGetUser.mockResolvedValue(employeeUser);

      await expect(
        requirePageAnyPermission([
          PERMISSIONS.ORDERS_VIEW,
          PERMISSIONS.USERS_MANAGE,
        ])
      ).resolves.toEqual(employeeUser);
    });

    it("deve negar quando nao possui nenhuma", async () => {
      mockGetUser.mockResolvedValue(employeeUser);

      await expect(
        requirePageAnyPermission([
          PERMISSIONS.USERS_MANAGE,
          PERMISSIONS.FINANCIAL_VIEW,
        ])
      ).rejects.toThrow(
        "REDIRECT:/auth/access-denied"
      );
    });

    it("deve negar lista vazia", async () => {
      mockGetUser.mockResolvedValue(adminUser);

      await expect(
        requirePageAnyPermission([])
      ).rejects.toThrow(
        "REDIRECT:/auth/access-denied"
      );
    });
  });

  describe("Erros inesperados", () => {
    it("deve propagar erros de infraestrutura", async () => {
      const error = new Error("Database unavailable");

      mockGetUser.mockRejectedValue(error);

      await expect(
        requirePageAuthentication()
      ).rejects.toBe(error);

      expect(redirect).not.toHaveBeenCalled();
    });
  });
});
