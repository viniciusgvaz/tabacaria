
import {
  describe,
  it,
  expect,
  afterEach,
} from 'vitest';

import { randomUUID } from 'node:crypto';

import { prisma } from '@/lib/prisma';

import {
  createAuditLog,
  AuditValidationError,
} from '@/modules/audit/audit.service';

describe('Audit - Transaction Rollback', () => {
  const createdUserIds: string[] = [];
  const createdEntityIds: string[] = [];

  function createEntityId(): string {
    const id = randomUUID();

    createdEntityIds.push(id);

    return id;
  }

  afterEach(async () => {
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
  });

  it('should rollback an audit log when the transaction fails', async () => {
    const entityId = createEntityId();

    await expect(
      prisma.$transaction(async (tx) => {
        const audit = await createAuditLog(
          {
            action: 'AUTH_LOGIN_SUCCESS',
            entityType: 'AUTH',
            entityId,
            changes: {
              role: 'ADMIN',
              method: 'PASSWORD',
              status: 'SUCCESS',
            },
          },
          tx
        );

        const persisted = await tx.auditLog.findUnique({
          where: {
            id: audit.id,
          },
        });

        expect(persisted).not.toBeNull();

        throw new Error('FORCED_ROLLBACK');
      })
    ).rejects.toThrow('FORCED_ROLLBACK');

    const total = await prisma.auditLog.count({
      where: {
        entityId,
      },
    });

    expect(total).toBe(0);
  });

  it('should rollback user creation and audit log together', async () => {
    const userId = randomUUID();

    createdUserIds.push(userId);
    createdEntityIds.push(userId);

    await expect(
      prisma.$transaction(async (tx) => {
        const user = await tx.user.create({
          data: {
            id: userId,
            supabaseId: randomUUID(),
            email: `rollback-${userId}@example.com`,
            name: 'Rollback Test User',
            role: 'ADMIN',
            active: true,
          },
        });

        await createAuditLog(
          {
            actorId: user.id,
            action: 'USER_CREATED',
            entityType: 'USER',
            entityId: userId,
          },
          tx
        );

        throw new Error('FORCED_ROLLBACK');
      })
    ).rejects.toThrow('FORCED_ROLLBACK');

    const user = await prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    const auditTotal = await prisma.auditLog.count({
      where: {
        entityId: userId,
      },
    });

    expect(user).toBeNull();
    expect(auditTotal).toBe(0);
  });

  it('should rollback multiple audit events together', async () => {
    const entityId = createEntityId();

    await expect(
      prisma.$transaction(async (tx) => {
        await createAuditLog(
          {
            action: 'AUTH_LOGIN_SUCCESS',
            entityType: 'AUTH',
            entityId,
            changes: {
              role: 'ADMIN',
              method: 'PASSWORD',
              status: 'SUCCESS',
            },
          },
          tx
        );

        await createAuditLog(
          {
            action: 'AUTH_LOGOUT',
            entityType: 'AUTH',
            entityId,
            changes: {
              role: 'ADMIN',
              scope: 'LOCAL',
              status: 'SUCCESS',
            },
          },
          tx
        );

        throw new Error('FORCED_ROLLBACK');
      })
    ).rejects.toThrow('FORCED_ROLLBACK');

    const total = await prisma.auditLog.count({
      where: {
        entityId,
      },
    });

    expect(total).toBe(0);
  });

  it('should rollback previous writes when audit validation fails', async () => {
    const entityId = createEntityId();

    await expect(
      prisma.$transaction(async (tx) => {
        await createAuditLog(
          {
            action: 'AUTH_LOGIN_SUCCESS',
            entityType: 'AUTH',
            entityId,
            changes: {
              role: 'ADMIN',
              method: 'PASSWORD',
              status: 'SUCCESS',
            },
          },
          tx
        );

        await createAuditLog(
          {
            action: 'AUTH_LOGIN_SUCCESS',
            entityType: 'PRODUCT',
            entityId,
          },
          tx
        );
      })
    ).rejects.toBeInstanceOf(
      AuditValidationError
    );

    const total = await prisma.auditLog.count({
      where: {
        entityId,
      },
    });

    expect(total).toBe(0);
  });

  it('should rollback previous writes when a foreign key constraint fails', async () => {
    const entityId = createEntityId();

    await expect(
      prisma.$transaction(async (tx) => {
        await createAuditLog(
          {
            action: 'AUTH_LOGIN_SUCCESS',
            entityType: 'AUTH',
            entityId,
            changes: {
              role: 'ADMIN',
              method: 'PASSWORD',
              status: 'SUCCESS',
            },
          },
          tx
        );

        await createAuditLog(
          {
            actorId: randomUUID(),
            action: 'AUTH_LOGIN_SUCCESS',
            entityType: 'AUTH',
            entityId,
          },
          tx
        );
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
});

