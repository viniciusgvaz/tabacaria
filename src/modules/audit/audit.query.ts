
import "server-only";

import { prisma } from "@/lib/prisma";

import type { Prisma } from "@/generated/prisma/client";

import {
  requirePermission,
} from "@/lib/auth/authorization";

import {
  PERMISSIONS,
} from "@/lib/auth/permissions";

import {
  auditLogFiltersSchema,
  auditLogIdSchema,
} from "./audit.schema";

const auditLogSelect = {
  id: true,
  actorId: true,
  action: true,
  entityType: true,
  entityId: true,
  redactedChanges: true,
  createdAt: true,

  actor: {
    select: {
      id: true,
      name: true,
      role: true,
    },
  },
} satisfies Prisma.AuditLogSelect;

export async function listAuditLogs(
  input: unknown = {}
) {
  await requirePermission(
    PERMISSIONS.AUDIT_LOGS_VIEW
  );

  const filters =
    auditLogFiltersSchema.parse(input);

  const {
    action,
    entityType,
    actorId,
    entityId,
    dateFrom,
    dateTo,
    page,
    pageSize,
  } = filters;

  const where: Prisma.AuditLogWhereInput = {};

  if (action) {
    where.action = action;
  }

  if (entityType) {
    where.entityType = entityType;
  }

  if (actorId) {
    where.actorId = actorId;
  }

  if (entityId) {
    where.entityId = entityId;
  }

  if (dateFrom || dateTo) {
    where.createdAt = {
      ...(dateFrom
        ? { gte: new Date(dateFrom) }
        : {}),

      ...(dateTo
        ? { lte: new Date(dateTo) }
        : {}),
    };
  }

  const skip = (page - 1) * pageSize;

  const [items, total] =
    await prisma.$transaction(
      [
        prisma.auditLog.findMany({
          where,
          skip,
          take: pageSize,

          orderBy: [
            { createdAt: "desc" },
            { id: "desc" },
          ],

          select: auditLogSelect,
        }),

        prisma.auditLog.count({
          where,
        }),
      ],
      {
        isolationLevel: "RepeatableRead",
      }
    );

  const totalPages = Math.ceil(
    total / pageSize
  );

  return {
    items,

    pagination: {
      page,
      pageSize,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    },
  };
}

export async function getAuditLogById(
  input: unknown
) {
  await requirePermission(
    PERMISSIONS.AUDIT_LOGS_VIEW
  );

  const id = auditLogIdSchema.parse(input);

  return prisma.auditLog.findUnique({
    where: {
      id,
    },
    select: auditLogSelect,
  });
}
