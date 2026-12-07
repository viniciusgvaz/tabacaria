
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
  safeCreateAuditLog,
  AuditValidationError,
} from '@/modules/audit/audit.service';

describe('Audit - Persistence Integration', () => {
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
  });

  it('should persist an audit log in MySQL', async () => {
    const entityId = createEntityId();

    const result = await createAuditLog({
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
    expect(persisted?.id).toBe(result.id);
    expect(persisted?.action).toBe(
      'AUTH_LOGIN_SUCCESS'
    );
    expect(persisted?.entityType).toBe('AUTH');
    expect(persisted?.entityId).toBe(entityId);
  });

  it('should persist sanitized metadata', async () => {
    const entityId = createEntityId();

    const result = await createAuditLog({
      action: 'AUTH_LOGIN_SUCCESS',
      entityType: 'AUTH',
      entityId,
      changes: {
        role: 'ADMIN',
        method: 'PASSWORD',
        status: 'SUCCESS',
        password: 'test-sensitive-password',
        email: 'test@example.com',
        token: 'test-sensitive-token',
      },
    });

    const persisted = await prisma.auditLog.findUnique({
      where: {
        id: result.id,
      },
    });

    expect(persisted?.redactedChanges).toEqual({
      role: 'ADMIN',
      method: 'PASSWORD',
      status: 'SUCCESS',
    });
  });

  it('should persist an anonymous audit event', async () => {
    const entityId = createEntityId();

    const result = await createAuditLog({
      actorId: null,
      action: 'AUTH_LOGIN_FAILED',
      entityType: 'AUTH',
      entityId,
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
    });

    expect(persisted).not.toBeNull();
    expect(persisted?.actorId).toBeNull();
  });

  it('should generate a valid identifier and timestamp', async () => {
    const result = await createAuditLog({
      action: 'AUTH_LOGIN_SUCCESS',
      entityType: 'AUTH',
      entityId: createEntityId(),
      changes: {
        role: 'ADMIN',
        method: 'PASSWORD',
        status: 'SUCCESS',
      },
    });

    expect(result.id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    );

    expect(result.createdAt).toBeInstanceOf(Date);

    expect(
      Number.isNaN(result.createdAt.getTime())
    ).toBe(false);
  });

  it('should reject an invalid entity identifier', async () => {
    await expect(
      createAuditLog({
        action: 'AUTH_LOGIN_SUCCESS',
        entityType: 'AUTH',
        entityId: 'invalid-id',
      })
    ).rejects.toBeInstanceOf(
      AuditValidationError
    );
  });

  it('should persist an event through the safe audit service', async () => {
    const entityId = createEntityId();

    const success = await safeCreateAuditLog({
      action: 'AUTH_LOGIN_SUCCESS',
      entityType: 'AUTH',
      entityId,
      changes: {
        role: 'EMPLOYEE',
        method: 'PASSWORD',
        status: 'SUCCESS',
      },
    });

    expect(success).toBe(true);

    const persisted = await prisma.auditLog.findFirst({
      where: {
        entityId,
      },
    });

    expect(persisted).not.toBeNull();
  });

  it('should reject incompatible events without persisting them', async () => {
    const entityId = createEntityId();

    await expect(
      createAuditLog({
        action: 'AUTH_LOGIN_SUCCESS',
        entityType: 'PRODUCT',
        entityId,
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
});
