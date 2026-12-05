
import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

vi.mock("server-only", () => ({}));

vi.mock("@/lib/auth/session", () => ({
  getAuthenticatedUser: vi.fn(),
}));

vi.mock("@/modules/audit/audit.service", () => ({
  safeCreateAuditLog: vi.fn(),
}));

import {
  getAuthenticatedUser,
} from "@/lib/auth/session";

import {
  safeCreateAuditLog,
} from "@/modules/audit/audit.service";

import {
  requireAuthenticatedUser,
  requirePermission,
  requireAllPermissions,
  requireAnyPermission,
} from "@/lib/auth/authorization";

import {
  PERMISSIONS,
} from "@/lib/auth/permissions";

const mockSession = vi.mocked(
  getAuthenticatedUser
);

const mockAudit = vi.mocked(
  safeCreateAuditLog
);

const employee = {
  id: "11111111-1111-4111-8111-111111111111",
  supabaseId:
    "22222222-2222-4222-8222-222222222222",
  email: "employee@example.com",
  name: "Funcionario Teste",
  role: "EMPLOYEE" as const,
  active: true,
};

const admin = {
  ...employee,
  id: "33333333-3333-4333-8333-333333333333",
  role: "ADMIN" as const,
};

describe("Authorization Audit", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mockAudit.mockResolvedValue(true);
  });

  it("audita usuario nao autenticado", async () => {
    mockSession.mockResolvedValue(null);

    await expect(
      requireAuthenticatedUser()
    ).rejects.toMatchObject({
      status: 401,
    });

    expect(mockAudit).toHaveBeenCalledOnce();

    expect(mockAudit).toHaveBeenCalledWith({
      actorId: null,
      action: "AUTH_ACCESS_DENIED",
      entityType: "AUTH",
      entityId: null,
      changes: {
        reason: "UNAUTHENTICATED",
        httpStatus: 401,
        status: "DENIED",
      },
    });
  });

  it("audita usuario inativo", async () => {
    mockSession.mockResolvedValue({
      ...employee,
      active: false,
    });

    await expect(
      requireAuthenticatedUser()
    ).rejects.toMatchObject({
      status: 401,
    });

    expect(mockAudit).toHaveBeenCalledOnce();
  });

  it("audita permissao insuficiente", async () => {
    mockSession.mockResolvedValue(employee);

    await expect(
      requirePermission(
        PERMISSIONS.FINANCIAL_VIEW
      )
    ).rejects.toMatchObject({
      status: 403,
    });

    expect(mockAudit).toHaveBeenCalledOnce();

    expect(mockAudit).toHaveBeenCalledWith({
      actorId: employee.id,
      action: "AUTH_ACCESS_DENIED",
      entityType: "AUTH",
      entityId: employee.id,
      changes: {
        role: "EMPLOYEE",
        reason: "INSUFFICIENT_PERMISSION",
        httpStatus: 403,
        status: "DENIED",
      },
    });
  });

  it("audita falha em multiplas permissoes obrigatorias", async () => {
    mockSession.mockResolvedValue(employee);

    await expect(
      requireAllPermissions([
        PERMISSIONS.DASHBOARD_VIEW,
        PERMISSIONS.FINANCIAL_VIEW,
      ])
    ).rejects.toMatchObject({
      status: 403,
    });

    expect(mockAudit).toHaveBeenCalledOnce();
  });

  it("audita ausencia de qualquer permissao exigida", async () => {
    mockSession.mockResolvedValue(employee);

    await expect(
      requireAnyPermission([
        PERMISSIONS.FINANCIAL_VIEW,
        PERMISSIONS.USERS_MANAGE,
      ])
    ).rejects.toMatchObject({
      status: 403,
    });

    expect(mockAudit).toHaveBeenCalledOnce();
  });

  it("nao audita acesso autorizado do administrador", async () => {
    mockSession.mockResolvedValue(admin);

    await expect(
      requirePermission(
        PERMISSIONS.FINANCIAL_VIEW
      )
    ).resolves.toEqual(admin);

    expect(mockAudit).not.toHaveBeenCalled();
  });

  it("nao audita acesso autorizado do funcionario", async () => {
    mockSession.mockResolvedValue(employee);

    await expect(
      requirePermission(
        PERMISSIONS.DASHBOARD_VIEW
      )
    ).resolves.toEqual(employee);

    expect(mockAudit).not.toHaveBeenCalled();
  });

  it("mantem acesso negado quando auditoria falha", async () => {
    mockSession.mockResolvedValue(employee);

    mockAudit.mockResolvedValue(false);

    await expect(
      requirePermission(
        PERMISSIONS.FINANCIAL_VIEW
      )
    ).rejects.toMatchObject({
      status: 403,
    });

    expect(mockAudit).toHaveBeenCalledOnce();
  });

  it("nao duplica auditoria quando autenticacao falha", async () => {
    mockSession.mockResolvedValue(null);

    await expect(
      requirePermission(
        PERMISSIONS.DASHBOARD_VIEW
      )
    ).rejects.toMatchObject({
      status: 401,
    });

    expect(mockAudit).toHaveBeenCalledOnce();
  });

  it("nao envia dados pessoais para auditoria", async () => {
    mockSession.mockResolvedValue(employee);

    await expect(
      requirePermission(
        PERMISSIONS.USERS_MANAGE
      )
    ).rejects.toMatchObject({
      status: 403,
    });

    const payload = JSON.stringify(
      mockAudit.mock.calls
    );

    expect(payload).not.toContain(
      employee.email
    );

    expect(payload).not.toContain(
      employee.name
    );

    expect(payload).not.toContain(
      employee.supabaseId
    );
  });
});
