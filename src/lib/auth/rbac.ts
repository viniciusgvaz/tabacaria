
import {
  ROLE_PERMISSIONS,
  type Permission,
  type Role,
} from "./permissions";

export function isValidRole(role: unknown): role is Role {
  return role === "ADMIN" || role === "EMPLOYEE";
}

export function getRolePermissions(
  role: unknown
): readonly Permission[] {
  if (!isValidRole(role)) {
    return [];
  }

  return [...ROLE_PERMISSIONS[role]];
}

export function hasPermission(
  role: unknown,
  permission: Permission
): boolean {
  return getRolePermissions(role).includes(permission);
}

export function hasAllPermissions(
  role: unknown,
  permissions: readonly Permission[]
): boolean {
  if (!isValidRole(role) || permissions.length === 0) {
    return false;
  }

  const rolePermissions = getRolePermissions(role);

  return permissions.every((permission) =>
    rolePermissions.includes(permission)
  );
}

export function hasAnyPermission(
  role: unknown,
  permissions: readonly Permission[]
): boolean {
  if (!isValidRole(role) || permissions.length === 0) {
    return false;
  }

  const rolePermissions = getRolePermissions(role);

  return permissions.some((permission) =>
    rolePermissions.includes(permission)
  );
}
