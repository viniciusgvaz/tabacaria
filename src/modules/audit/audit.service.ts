
import "server-only";

import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import {
  type CreateAuditLogInput,
} from "./audit.types";

import {
  isValidAuditAction,
  isValidAuditEntity,
  validateAuditChanges,
} from "./audit.validator";

type AuditDatabaseClient = Pick<
  Prisma.TransactionClient,
  "auditLog"
>;

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export class AuditValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AuditValidationError";
  }
}

function validateIdentifier(
  value: string | null | undefined,
  field: string
): string | null {
  if (value === null || value === undefined) {
    return null;
  }

  if (
    typeof value !== "string" ||
    !UUID_PATTERN.test(value)
  ) {
    throw new AuditValidationError(
      `Identificador invalido: ${field}.`
    );
  }

  return value;
}

export async function createAuditLog(
  input: CreateAuditLogInput,
  db: AuditDatabaseClient = prisma
) {
  if (!isValidAuditAction(input.action)) {
    throw new AuditValidationError(
      "Evento de auditoria invalido."
    );
  }

  if (!isValidAuditEntity(input.entityType)) {
    throw new AuditValidationError(
      "Entidade de auditoria invalida."
    );
  }

  if (
    input.action.startsWith("AUTH_") &&
    input.entityType !== "AUTH"
  ) {
    throw new AuditValidationError(
      "Entidade incompativel com evento de autenticacao."
    );
  }

  const actorId = validateIdentifier(
    input.actorId,
    "actorId"
  );

  const entityId = validateIdentifier(
    input.entityId,
    "entityId"
  );

  const redactedChanges = validateAuditChanges(
    input.action,
    input.changes ?? {}
  );

  return db.auditLog.create({
    data: {
      actorId,
      action: input.action,
      entityType: input.entityType,
      entityId,
      redactedChanges,
    },
    select: {
      id: true,
      actorId: true,
      action: true,
      entityType: true,
      entityId: true,
      createdAt: true,
    },
  });
}


export async function safeCreateAuditLog(
  input: CreateAuditLogInput
): Promise<boolean> {
  try {
    await createAuditLog(input);

    return true;
  } catch (error) {
    console.error("[AUDIT] Falha ao registrar evento.", {
      action: isValidAuditAction(input.action)
        ? input.action
        : "INVALID_ACTION",

      errorType:
        error instanceof AuditValidationError
          ? "VALIDATION_ERROR"
          : "PERSISTENCE_ERROR",
    });

    return false;
  }
}
