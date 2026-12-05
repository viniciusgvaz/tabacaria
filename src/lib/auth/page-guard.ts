
import "server-only";

import { redirect } from "next/navigation";

import {
  AuthorizationError,
  requireAuthenticatedUser,
  requirePermission,
  requireAllPermissions,
  requireAnyPermission,
} from "./authorization";

import type { Permission } from "./permissions";

function handlePageAuthorizationError(
  error: unknown
): never {
  if (error instanceof AuthorizationError) {
    if (error.status === 401) {
      redirect("/auth/login");
    }

    if (error.status === 403) {
      redirect("/auth/access-denied");
    }
  }

  throw error;
}

export async function requirePageAuthentication() {
  try {
    return await requireAuthenticatedUser();
  } catch (error) {
    return handlePageAuthorizationError(error);
  }
}

export async function requirePagePermission(
  permission: Permission
) {
  try {
    return await requirePermission(permission);
  } catch (error) {
    return handlePageAuthorizationError(error);
  }
}

export async function requirePageAllPermissions(
  permissions: readonly Permission[]
) {
  try {
    return await requireAllPermissions(permissions);
  } catch (error) {
    return handlePageAuthorizationError(error);
  }
}

export async function requirePageAnyPermission(
  permissions: readonly Permission[]
) {
  try {
    return await requireAnyPermission(permissions);
  } catch (error) {
    return handlePageAuthorizationError(error);
  }
}
