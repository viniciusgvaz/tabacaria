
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
} from '@/modules/audit/audit.service';

describe('Audit - Transaction Commit', () => {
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

  it('should persist an audit log after transaction commit', async () => {
    const entityId = createEntityId();

    const result = await prisma.$transaction(
      async (tx) => {
        return createAuditLog(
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
      }
    );

    const persisted = await prisma.auditLog.findUnique({
      where: {
        id: result.id,
      },
    });

    expect(persisted).not.toBeNull();
    expect(persisted?.entityId).toBe(entityId);
    expect(persisted?.action).toBe(
      'AUTH_LOGIN_SUCCESS'
    );
  });

  it('should commit user creation and audit log atomically', async () => {
    const userId = randomUUID();
    const entityId = createEntityId();

    createdUserIds.push(userId);

    const result = await prisma.$transaction(
      async (tx) => {
        const user = await tx.user.create({
          data: {
            id: userId,
            supabaseId: randomUUID(),
            email: `integration-${userId}@example.com`,
            name: 'Transaction Test User',
            role: 'ADMIN',
            active: true,
          },
        });

        const audit = await createAuditLog(
          {
            actorId: user.id,
            action: 'USER_CREATED',
            entityType: 'USER',
            entityId,
          },
          tx
        );

        return {
          user,
          audit,
        };
      }
    );

    const persistedUser = await prisma.user.findUnique({
      where: {
        id: result.user.id,
      },
    });

    const persistedAudit = await prisma.auditLog.findUnique({
      where: {
        id: result.audit.id,
      },
    });

    expect(persistedUser).not.toBeNull();
    expect(persistedAudit).not.toBeNull();
    expect(persistedAudit?.actorId).toBe(userId);
    expect(persistedAudit?.action).toBe(
      'USER_CREATED'
    );
  });

  it('should commit multiple audit events in the same transaction', async () => {
    const entityId = createEntityId();

    const results = await prisma.$transaction(
      async (tx) => {
        const first = await createAuditLog(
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

        const second = await createAuditLog(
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

        return [first, second];
      }
    );

    const persisted = await prisma.auditLog.findMany({
      where: {
        entityId,
      },
    });

    expect(persisted).toHaveLength(2);

    expect(
      persisted.map((item) => item.id)
    ).toEqual(
      expect.arrayContaining(
        results.map((item) => item.id)
      )
    );
  });

  it('should read an audit log inside its transaction', async () => {
    const entityId = createEntityId();

    const auditId = await prisma.$transaction(
      async (tx) => {
        const audit = await createAuditLog(
          {
            action: 'AUTH_LOGIN_SUCCESS',
            entityType: 'AUTH',
            entityId,
            changes: {
              role: 'EMPLOYEE',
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
        expect(persisted?.entityId).toBe(entityId);

        return audit.id;
      }
    );

    const committed = await prisma.auditLog.findUnique({
      where: {
        id: auditId,
      },
    });

    expect(committed).not.toBeNull();
  });
});
