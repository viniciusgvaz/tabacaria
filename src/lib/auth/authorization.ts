
import "server-only";

import { getAuthenticatedUser } from "./session";

import {
  hasPermission,
  hasAllPermissions,
  hasAnyPermission,
  isValidRole,
} from "./rbac";

import type { Permission } from "./permissions";

import {
  safeCreateAuditLog,
} from "@/modules/audit/audit.service";

import {
  AUDIT_ACTIONS,
  AUDIT_ENTITIES,
} from "@/modules/audit/audit.types";

type AuthorizationFailureReason =
  | "UNAUTHENTICATED"
  | "INSUFFICIENT_PERMISSION"
  | "INVALID_ROLE";

type AuthenticatedUser = NonNullable<
  Awaited<ReturnType<typeof getAuthenticatedUser>>
>;

export class AuthorizationError extends Error {
  constructor(
    public readonly status: 401 | 403,
    message: string
  ) {
    super(message);
    this.name = "AuthorizationError";
  }
}

async function auditAuthorizationFailure(
  reason: AuthorizationFailureReason,
  status: 401 | 403,
  user: AuthenticatedUser | null = null
): Promise<void> {
  await safeCreateAuditLog({
    actorId: user?.id ?? null,
    action: AUDIT_ACTIONS.AUTH_ACCESS_DENIED,
    entityType: AUDIT_ENTITIES.AUTH,
    entityId: user?.id ?? null,
    changes: {
      ...(user && isValidRole(user.role)
        ? { role: user.role }
        : {}),
      reason,
      httpStatus: status,
      status: "DENIED",
    },
  });
}

export async function requireAuthenticatedUser() {
  const user = await getAuthenticatedUser();

  // Usuario nao autenticado ou inativo
  if (!user || !user.active) {
    await auditAuthorizationFailure(
      "UNAUTHENTICATED",
      401
    );

    throw new AuthorizationError(
      401,
      "Autenticacao necessaria."
    );
  }

  // Papel administrativo invalido
  if (!isValidRole(user.role)) {
    await auditAuthorizationFailure(
      "INVALID_ROLE",
      403,
      user
    );

    throw new AuthorizationError(
      403,
      "Acesso negado."
    );
  }

  return user;
}

export async function requirePermission(
  permission: Permission
) {
  const user = await requireAuthenticatedUser();

  if (!hasPermission(user.role, permission)) {
    await auditAuthorizationFailure(
      "INSUFFICIENT_PERMISSION",
      403,
      user
    );

    throw new AuthorizationError(
      403,
      "Permissao insuficiente."
    );
  }

  return user;
}

export async function requireAllPermissions(
  permissions: readonly Permission[]
) {
  const user = await requireAuthenticatedUser();

  if (!hasAllPermissions(user.role, permissions)) {
    await auditAuthorizationFailure(
      "INSUFFICIENT_PERMISSION",
      403,
      user
    );

    throw new AuthorizationError(
      403,
      "Permissoes insuficientes."
    );
  }

  return user;
}

export async function requireAnyPermission(
  permissions: readonly Permission[]
) {
  const user = await requireAuthenticatedUser();

  if (!hasAnyPermission(user.role, permissions)) {
    await auditAuthorizationFailure(
      "INSUFFICIENT_PERMISSION",
      403,
      user
    );

    throw new AuthorizationError(
      403,
      "Permissao insuficiente."
    );
  }

  return user;
}
