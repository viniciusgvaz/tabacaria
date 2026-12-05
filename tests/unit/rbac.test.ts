
import { describe, expect, it } from "vitest";

import {
  PERMISSIONS,
  type Permission,
} from "../../src/lib/auth/permissions";

import {
  isValidRole,
  getRolePermissions,
  hasPermission,
  hasAllPermissions,
  hasAnyPermission,
} from "../../src/lib/auth/rbac";

describe("RBAC - Role-Based Access Control", () => {
  describe("isValidRole", () => {
    it("deve reconhecer ADMIN", () => {
      expect(isValidRole("ADMIN")).toBe(true);
    });

    it("deve reconhecer EMPLOYEE", () => {
      expect(isValidRole("EMPLOYEE")).toBe(true);
    });

    it("deve rejeitar papel desconhecido", () => {
      expect(isValidRole("CUSTOMER")).toBe(false);
    });

    it("deve rejeitar papel nulo", () => {
      expect(isValidRole(null)).toBe(false);
    });

    it("deve rejeitar papel indefinido", () => {
      expect(isValidRole(undefined)).toBe(false);
    });
  });

  describe("getRolePermissions", () => {
    it("ADMIN deve possuir 26 permissoes", () => {
      expect(getRolePermissions("ADMIN")).toHaveLength(26);
    });

    it("EMPLOYEE deve possuir 10 permissoes", () => {
      expect(getRolePermissions("EMPLOYEE")).toHaveLength(10);
    });

    it("papel invalido nao deve possuir permissoes", () => {
      expect(getRolePermissions("UNKNOWN")).toEqual([]);
    });

    it("nao deve possuir permissoes duplicadas", () => {
      for (const role of ["ADMIN", "EMPLOYEE"]) {
        const permissions = getRolePermissions(role);

        expect(new Set(permissions).size).toBe(
          permissions.length
        );
      }
    });
  });

  describe("hasPermission", () => {
    it("ADMIN deve possuir todas as permissoes", () => {
      for (const permission of Object.values(PERMISSIONS)) {
        expect(
          hasPermission("ADMIN", permission)
        ).toBe(true);
      }
    });

    it("EMPLOYEE deve visualizar pedidos", () => {
      expect(
        hasPermission(
          "EMPLOYEE",
          PERMISSIONS.ORDERS_VIEW
        )
      ).toBe(true);
    });

    it("EMPLOYEE deve confirmar pedidos", () => {
      expect(
        hasPermission(
          "EMPLOYEE",
          PERMISSIONS.ORDERS_CONFIRM
        )
      ).toBe(true);
    });

    it("EMPLOYEE deve consultar estoque", () => {
      expect(
        hasPermission(
          "EMPLOYEE",
          PERMISSIONS.INVENTORY_VIEW
        )
      ).toBe(true);
    });

    it("EMPLOYEE nao deve cadastrar produtos", () => {
      expect(
        hasPermission(
          "EMPLOYEE",
          PERMISSIONS.PRODUCTS_CREATE
        )
      ).toBe(false);
    });

    it("EMPLOYEE nao deve ajustar estoque", () => {
      expect(
        hasPermission(
          "EMPLOYEE",
          PERMISSIONS.INVENTORY_ADJUST
        )
      ).toBe(false);
    });

    it("EMPLOYEE nao deve cancelar pedidos confirmados", () => {
      expect(
        hasPermission(
          "EMPLOYEE",
          PERMISSIONS.ORDERS_CANCEL_CONFIRMED
        )
      ).toBe(false);
    });

    it("EMPLOYEE nao deve acessar dados financeiros", () => {
      expect(
        hasPermission(
          "EMPLOYEE",
          PERMISSIONS.FINANCIAL_VIEW
        )
      ).toBe(false);
    });

    it("EMPLOYEE nao deve gerenciar usuarios", () => {
      expect(
        hasPermission(
          "EMPLOYEE",
          PERMISSIONS.USERS_MANAGE
        )
      ).toBe(false);
    });

    it("EMPLOYEE nao deve acessar auditoria", () => {
      expect(
        hasPermission(
          "EMPLOYEE",
          PERMISSIONS.AUDIT_LOGS_VIEW
        )
      ).toBe(false);
    });

    it("papel desconhecido deve ter acesso negado", () => {
      expect(
        hasPermission(
          "UNKNOWN",
          PERMISSIONS.DASHBOARD_VIEW
        )
      ).toBe(false);
    });

    it("deve rejeitar permissoes inexistentes", () => {
      expect(
        hasPermission(
          "ADMIN",
          "invalid:permission" as Permission
        )
      ).toBe(false);
    });

    it("EMPLOYEE deve possuir exatamente a matriz aprovada", () => {
      const expected: Permission[] = [
        PERMISSIONS.DASHBOARD_VIEW,
        PERMISSIONS.ORDERS_VIEW,
        PERMISSIONS.ORDERS_CONFIRM,
        PERMISSIONS.ORDERS_UPDATE_STATUS,
        PERMISSIONS.ORDERS_CREATE_MANUAL,
        PERMISSIONS.ORDERS_CANCEL_PENDING,
        PERMISSIONS.PRODUCTS_VIEW,
        PERMISSIONS.INVENTORY_VIEW,
        PERMISSIONS.INVENTORY_MOVEMENTS_VIEW,
        PERMISSIONS.NOTIFICATIONS_VIEW,
      ];

      for (const permission of Object.values(PERMISSIONS)) {
        expect(
          hasPermission("EMPLOYEE", permission)
        ).toBe(expected.includes(permission));
      }
    });
  });

  describe("hasAllPermissions", () => {
    it("deve permitir quando todas estiverem presentes", () => {
      expect(
        hasAllPermissions("EMPLOYEE", [
          PERMISSIONS.ORDERS_VIEW,
          PERMISSIONS.ORDERS_CONFIRM,
        ])
      ).toBe(true);
    });

    it("deve negar quando uma permissao estiver ausente", () => {
      expect(
        hasAllPermissions("EMPLOYEE", [
          PERMISSIONS.ORDERS_VIEW,
          PERMISSIONS.USERS_MANAGE,
        ])
      ).toBe(false);
    });

    it("deve negar lista vazia", () => {
      expect(
        hasAllPermissions("ADMIN", [])
      ).toBe(false);
    });

    it("deve negar papel invalido", () => {
      expect(
        hasAllPermissions("UNKNOWN", [
          PERMISSIONS.ORDERS_VIEW,
        ])
      ).toBe(false);
    });
  });

  describe("hasAnyPermission", () => {
    it("deve permitir quando pelo menos uma estiver presente", () => {
      expect(
        hasAnyPermission("EMPLOYEE", [
          PERMISSIONS.ORDERS_VIEW,
          PERMISSIONS.USERS_MANAGE,
        ])
      ).toBe(true);
    });

    it("deve negar quando nenhuma estiver presente", () => {
      expect(
        hasAnyPermission("EMPLOYEE", [
          PERMISSIONS.USERS_MANAGE,
          PERMISSIONS.AUDIT_LOGS_VIEW,
        ])
      ).toBe(false);
    });

    it("deve negar lista vazia", () => {
      expect(
        hasAnyPermission("ADMIN", [])
      ).toBe(false);
    });

    it("deve negar papel invalido", () => {
      expect(
        hasAnyPermission("UNKNOWN", [
          PERMISSIONS.ORDERS_VIEW,
        ])
      ).toBe(false);
    });
  });
});
