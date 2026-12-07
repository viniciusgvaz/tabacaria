
import {
  describe,
  it,
  expect,
  afterEach,
  vi,
} from 'vitest';

import { randomUUID } from 'node:crypto';

import { prisma } from '@/lib/prisma';

import {
  createAuditLog,
  safeCreateAuditLog,
} from '@/modules/audit/audit.service';

describe('Audit - Referential Integrity', () => {
  const createdUserIds: string[] = [];
  const createdEntityIds: string[] = [];

  async function createTestUser() {
    const id = randomUUID();

    createdUserIds.push(id);

    return prisma.user.create({
      data: {
        id,
        supabaseId: randomUUID(),
        email: `integration-${id}@example.com`,
        name: 'Integration Test User',
        role: 'ADMIN',
        active: true,
      },
    });
  }

  function createEntityId(): string {
    const id = randomUUID();

    createdEntityIds.push(id);

    return id;
  }

  afterEach(async () => {
    try {
      if (createdEntityIds.length > 0) {
        await prisma.auditLog.deleteMany({
          where: {
            entityId: {
              in: createdEntityIds,
            },
          },
        });

        createdEntityIds.length = 0;
      }

      if (createdUserIds.length > 0) {
        await prisma.user.deleteMany({
          where: {
            id: {
              in: createdUserIds,
            },
          },
        });

        createdUserIds.length = 0;
      }
    } finally {
      vi.restoreAllMocks();
    }
  });

  it('should persist an audit log with an existing user', async () => {
    const user = await createTestUser();
    const entityId = createEntityId();

    const result = await createAuditLog({
      actorId: user.id,
      action: 'AUTH_LOGIN_SUCCESS',
      entityType: 'AUTH',
      entityId,
      changes: {
        role: 'ADMIN',
        method: 'PASSWORD',
        status: 'SUCCESS',
      },
    });

    const persisted = await prisma.auditLog.findUnique({
      where: {
        id: result.id,
      },
    });

    expect(persisted).not.toBeNull();
    expect(persisted?.actorId).toBe(user.id);
  });

  it('should reject an audit log with a nonexistent user', async () => {
    const entityId = createEntityId();

    await expect(
      createAuditLog({
        actorId: randomUUID(),
        action: 'AUTH_LOGIN_SUCCESS',
        entityType: 'AUTH',
        entityId,
        changes: {
          role: 'ADMIN',
          method: 'PASSWORD',
          status: 'SUCCESS',
        },
      })
    ).rejects.toMatchObject({
      code: 'P2003',
    });

    const total = await prisma.auditLog.count({
      where: {
        entityId,
      },
    });

    expect(total).toBe(0);
  });

  it('should prevent deletion of a user linked to an audit log', async () => {
    const user = await createTestUser();

    const audit = await createAuditLog({
      actorId: user.id,
      action: 'AUTH_LOGIN_SUCCESS',
      entityType: 'AUTH',
      entityId: createEntityId(),
      changes: {
        role: 'ADMIN',
        method: 'PASSWORD',
        status: 'SUCCESS',
      },
    });

    await expect(
      prisma.user.delete({
        where: {
          id: user.id,
        },
      })
    ).rejects.toMatchObject({
      code: 'P2003',
    });

    const persistedUser = await prisma.user.findUnique({
      where: {
        id: user.id,
      },
    });

    const persistedAudit = await prisma.auditLog.findUnique({
      where: {
        id: audit.id,
      },
    });

    expect(persistedUser).not.toBeNull();
    expect(persistedAudit).not.toBeNull();
    expect(persistedAudit?.actorId).toBe(user.id);
  });

  it('should allow audit events without an associated user', async () => {
    const result = await createAuditLog({
      action: 'AUTH_LOGIN_FAILED',
      entityType: 'AUTH',
      entityId: createEntityId(),
      changes: {
        method: 'PASSWORD',
        reason: 'INVALID_CREDENTIALS',
        status: 'FAILED',
      },
    });

    const persisted = await prisma.auditLog.findUnique({
      where: {
        id: result.id,
      },
      include: {
        actor: true,
      },
    });

    expect(persisted).not.toBeNull();
    expect(persisted?.actorId).toBeNull();
    expect(persisted?.actor).toBeNull();
  });

  it('should return false when safe audit references a nonexistent user', async () => {
    const entityId = createEntityId();

    const errorSpy = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    const success = await safeCreateAuditLog({
      actorId: randomUUID(),
      action: 'AUTH_LOGIN_SUCCESS',
      entityType: 'AUTH',
      entityId,
      changes: {
        role: 'ADMIN',
        method: 'PASSWORD',
        status: 'SUCCESS',
      },
    });

    expect(success).toBe(false);

    expect(errorSpy).toHaveBeenCalledWith(
      '[AUDIT] Falha ao registrar evento.',
      {
        action: 'AUTH_LOGIN_SUCCESS',
        errorType: 'PERSISTENCE_ERROR',
      }
    );

    const total = await prisma.auditLog.count({
      where: {
        entityId,
      },
    });

    expect(total).toBe(0);
  });

  it('should retrieve the related audit actor correctly', async () => {
    const user = await createTestUser();

    const result = await createAuditLog({
      actorId: user.id,
      action: 'AUTH_LOGIN_SUCCESS',
      entityType: 'AUTH',
      entityId: createEntityId(),
      changes: {
        role: 'ADMIN',
        method: 'PASSWORD',
        status: 'SUCCESS',
      },
    });

    const persisted = await prisma.auditLog.findUnique({
      where: {
        id: result.id,
      },
      include: {
        actor: {
          select: {
            id: true,
            name: true,
            role: true,
          },
        },
      },
    });

    expect(persisted?.actor).toEqual({
      id: user.id,
      name: user.name,
      role: 'ADMIN',
    });
  });
});
