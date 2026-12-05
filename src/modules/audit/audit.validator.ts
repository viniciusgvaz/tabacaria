
import {
  AUDIT_ACTIONS,
  AUDIT_ENTITIES,
  type AuditAction,
  type AuditEntity,
  type AuditChanges,
  type AuditValue,
} from "./audit.types";

import {
  sanitizeAuditChanges,
} from "./audit.sanitizer";

const VALID_ACTIONS: ReadonlySet<string> =
  new Set(Object.values(AUDIT_ACTIONS));

const VALID_ENTITIES: ReadonlySet<string> =
  new Set(Object.values(AUDIT_ENTITIES));

const ALLOWED_VALUES: Readonly<
  Record<string, readonly AuditValue[]>
> = {
  role: [
    "ADMIN",
    "EMPLOYEE",
  ],

  method: [
    "PASSWORD",
    "EMAIL_RECOVERY",
  ],

  reason: [
    "INVALID_CREDENTIALS",
    "EMAIL_NOT_CONFIRMED",
    "USER_NOT_FOUND",
    "USER_INACTIVE",
    "INVALID_ROLE",
    "UNAUTHENTICATED",
    "INSUFFICIENT_PERMISSION",
    "INVALID_TOKEN",
    "EXPIRED_TOKEN",
    "INVALID_RECOVERY_SESSION",
    "RECOVERY_GRANT_CONSUMED",
    "PROVIDER_ERROR",
    "INTERNAL_ERROR",
    "INVALID_ORIGIN",
  ],

  status: [
    "SUCCESS",
    "FAILED",
    "REQUESTED",
    "DENIED",
  ],

  scope: [
    "LOCAL",
    "GLOBAL",
  ],

  active: [
    true,
    false,
  ],

  httpStatus: [
    200,
    400,
    401,
    403,
    429,
    500,
  ],
};

const ALLOWED_FIELDS: Partial<
  Record<AuditAction, readonly string[]>
> = {
  [AUDIT_ACTIONS.AUTH_LOGIN_SUCCESS]: [
    "role",
    "method",
    "status",
  ],

  [AUDIT_ACTIONS.AUTH_LOGIN_FAILED]: [
    "method",
    "reason",
    "status",
  ],

  [AUDIT_ACTIONS.AUTH_LOGOUT]: [
    "role",
    "scope",
    "status",
  ],

  [AUDIT_ACTIONS.AUTH_PASSWORD_RESET_REQUESTED]: [
    "method",
    "status",
  ],

  [AUDIT_ACTIONS.AUTH_PASSWORD_RESET_SUCCESS]: [
    "method",
    "status",
  ],

  [AUDIT_ACTIONS.AUTH_PASSWORD_RESET_FAILED]: [
    "method",
    "reason",
    "status",
  ],

  [AUDIT_ACTIONS.AUTH_ACCESS_DENIED]: [
    "role",
    "reason",
    "httpStatus",
    "status",
  ],
};

export function isValidAuditAction(
  action: unknown
): action is AuditAction {
  return (
    typeof action === "string" &&
    VALID_ACTIONS.has(action)
  );
}

export function isValidAuditEntity(
  entity: unknown
): entity is AuditEntity {
  return (
    typeof entity === "string" &&
    VALID_ENTITIES.has(entity)
  );
}

export function validateAuditChanges(
  action: AuditAction,
  changes: AuditChanges = {}
): AuditChanges {
  if (!isValidAuditAction(action)) {
    throw new Error("Evento de auditoria invalido.");
  }

  const allowedFields = ALLOWED_FIELDS[action] ?? [];

  const result: AuditChanges = {};

  for (const field of allowedFields) {
    if (!Object.hasOwn(changes, field)) {
      continue;
    }

    const value = changes[field];
    const allowedValues = ALLOWED_VALUES[field];

    if (!allowedValues?.includes(value)) {
      continue;
    }

    result[field] = value;
  }

  return sanitizeAuditChanges(result);
}
