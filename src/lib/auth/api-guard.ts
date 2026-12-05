
import "server-only";

import { NextResponse } from "next/server";

import {
  AuthorizationError,
  requireAuthenticatedUser,
  requirePermission,
  requireAllPermissions,
  requireAnyPermission,
} from "./authorization";

import type { Permission } from "./permissions";

type AuthenticatedUser = Awaited<
  ReturnType<typeof requireAuthenticatedUser>
>;

type ApiHandler = (
  user: AuthenticatedUser
) => Promise<Response>;

export function handleApiError(
  error: unknown
): NextResponse {
  const headers = {
    "Cache-Control": "private, no-store",
  };

  if (error instanceof AuthorizationError) {
    return NextResponse.json(
      {
        success: false,
        code:
          error.status === 401
            ? "UNAUTHORIZED"
            : "FORBIDDEN",
        message: error.message,
      },
      {
        status: error.status,
        headers,
      }
    );
  }

  console.error("[API] Erro interno inesperado.");

  return NextResponse.json(
    {
      success: false,
      code: "INTERNAL_SERVER_ERROR",
      message: "Erro interno do servidor.",
    },
    {
      status: 500,
      headers,
    }
  );
}

async function executeProtectedHandler(
  authorize: () => Promise<AuthenticatedUser>,
  handler: ApiHandler
): Promise<Response> {
  try {
    const user = await authorize();

    const response = await handler(user);

    response.headers.set(
      "Cache-Control",
      "private, no-store"
    );

    return response;
  } catch (error) {
    return handleApiError(error);
  }
}

export async function withApiAuthentication(
  handler: ApiHandler
): Promise<Response> {
  return executeProtectedHandler(
    requireAuthenticatedUser,
    handler
  );
}

export async function withApiPermission(
  permission: Permission,
  handler: ApiHandler
): Promise<Response> {
  return executeProtectedHandler(
    () => requirePermission(permission),
    handler
  );
}

export async function withApiAllPermissions(
  permissions: readonly Permission[],
  handler: ApiHandler
): Promise<Response> {
  return executeProtectedHandler(
    () => requireAllPermissions(permissions),
    handler
  );
}

export async function withApiAnyPermission(
  permissions: readonly Permission[],
  handler: ApiHandler
): Promise<Response> {
  return executeProtectedHandler(
    () => requireAnyPermission(permissions),
    handler
  );
}
