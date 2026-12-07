import {
  describe,
  it,
  expect,
  beforeEach,
  afterEach,
  vi,
} from 'vitest';

import { randomUUID } from 'node:crypto';
import { ZodError } from 'zod';

import { prisma } from '@/lib/prisma';

import {
  getAuthenticatedUser,
} from '@/lib/auth/session';

import {
  listAuditLogs,
  getAuditLogById,
} from '@/modules/audit/audit.query';

vi.mock('@/lib/auth/session', () => ({
  getAuthenticatedUser: vi.fn(),
}));

const mockGetAuthenticatedUser =
  vi.mocked(getAuthenticatedUser);

describe('Audit - Query Integration', () => {
  let adminId: string;
  let employeeId: string;
  let entityId: string;

  let firstId: string;
  let secondId: string;
  let thirdId: string;

  let existingAnonymousAuditIds: string[] | null = null;

  const createdUserIds: string[] = [];
  const createdEntityIds: string[] = [];

  async function createTestUser(
    role: 'ADMIN' | 'EMPLOYEE'
  ) {
    const id = randomUUID();

    createdUserIds.push(id);

    return prisma.user.create({
      data: {
        id,
        supabaseId: randomUUID(),
        email: `query-${id}@example.com`,
        name: `Query Test ${role}`,
        role,
        active: true,
      },
    });
  }

  beforeEach(async () => {
    existingAnonymousAuditIds = null;
    existingAnonymousAuditIds = (
      await prisma.auditLog.findMany({
        where: {
          actorId: null,
          entityId: null,
          action: 'AUTH_ACCESS_DENIED',
        },
        select: { id: true },
      })
    ).map((item) => item.id);

    const admin = await createTestUser('ADMIN');
    const employee = await createTestUser('EMPLOYEE');

    adminId = admin.id;
    employeeId = employee.id;

    entityId = randomUUID();

    createdEntityIds.push(
      entityId,
      adminId,
      employeeId
    );

    mockGetAuthenticatedUser.mockResolvedValue({
      id: admin.id,
      supabaseId: admin.supabaseId,
      email: admin.email,
      name: admin.name,
      role: admin.role,
      active: admin.active,
    });

    const first = await prisma.auditLog.create({
      data: {
        actorId: adminId,
        action: 'AUTH_LOGIN_SUCCESS',
        entityType: 'AUTH',
        entityId,
        redactedChanges: {
          role: 'ADMIN',
          method: 'PASSWORD',
          status: 'SUCCESS',
        },
        createdAt: new Date(
          '2025-01-10T10:00:00.000Z'
        ),
      },
    });

    const second = await prisma.auditLog.create({
      data: {
        actorId: adminId,
        action: 'AUTH_LOGOUT',
        entityType: 'AUTH',
        entityId,
        redactedChanges: {
          role: 'ADMIN',
          scope: 'LOCAL',
          status: 'SUCCESS',
        },
        createdAt: new Date(
          '2025-01-11T10:00:00.000Z'
        ),
      },
    });

    const third = await prisma.auditLog.create({
      data: {
        actorId: employeeId,
        action: 'PRODUCT_CREATED',
        entityType: 'PRODUCT',
        entityId,
        redactedChanges: {},
        createdAt: new Date(
          '2025-01-12T10:00:00.000Z'
        ),
      },
    });

    firstId = first.id;
    secondId = second.id;
    thirdId = third.id;
  });

  afterEach(async () => {
    try {
      if (existingAnonymousAuditIds !== null) {
        await prisma.auditLog.deleteMany({
          where: {
            actorId: null,
            entityId: null,
            action: 'AUTH_ACCESS_DENIED',
            id: { notIn: existingAnonymousAuditIds },
          },
        });
      }

      await prisma.auditLog.deleteMany({
        where: {
          OR: [
            { entityId: { in: createdEntityIds } },
            { actorId: { in: createdUserIds } },
          ],
        },
      });

      await prisma.user.deleteMany({
        where: { id: { in: createdUserIds } },
      });
    } finally {
      createdEntityIds.length = 0;
      createdUserIds.length = 0;
      existingAnonymousAuditIds = null;
      mockGetAuthenticatedUser.mockReset();
    }
  });

  it('should list audit logs', async () => {
    const result = await listAuditLogs({
      entityId,
    });

    expect(result.items).toHaveLength(3);
    expect(result.pagination.total).toBe(3);
  });

  it('should filter audit logs by action', async () => {
    const result = await listAuditLogs({
      entityId,
      action: 'AUTH_LOGIN_SUCCESS',
    });

    expect(result.items).toHaveLength(1);
    expect(result.items[0].id).toBe(firstId);
  });

  it('should filter audit logs by entity type', async () => {
    const result = await listAuditLogs({
      entityId,
      entityType: 'PRODUCT',
    });

    expect(result.items).toHaveLength(1);
    expect(result.items[0].id).toBe(thirdId);
  });

  it('should filter audit logs by actor', async () => {
    const result = await listAuditLogs({
      entityId,
      actorId: adminId,
    });

    expect(result.items).toHaveLength(2);

    expect(
      result.items.every(
        (item) => item.actorId === adminId
      )
    ).toBe(true);
  });

  it('should filter audit logs by entity identifier', async () => {
    const result = await listAuditLogs({
      entityId: randomUUID(),
    });

    expect(result.items).toHaveLength(0);
    expect(result.pagination.total).toBe(0);
  });

  it('should filter audit logs by date range', async () => {
    const result = await listAuditLogs({
      entityId,
      dateFrom: '2025-01-11T00:00:00.000Z',
      dateTo: '2025-01-12T00:00:00.000Z',
    });

    expect(result.items).toHaveLength(1);
    expect(result.items[0].id).toBe(secondId);
  });

  it('should combine multiple filters', async () => {
    const result = await listAuditLogs({
      entityId,
      actorId: adminId,
      entityType: 'AUTH',
      action: 'AUTH_LOGOUT',
    });

    expect(result.items).toHaveLength(1);
    expect(result.items[0].id).toBe(secondId);
  });

  it('should paginate audit logs correctly', async () => {
    const firstPage = await listAuditLogs({
      entityId,
      page: 1,
      pageSize: 2,
    });

    const secondPage = await listAuditLogs({
      entityId,
      page: 2,
      pageSize: 2,
    });

    expect(firstPage.items).toHaveLength(2);
    expect(secondPage.items).toHaveLength(1);

    expect(firstPage.pagination).toEqual({
      page: 1,
      pageSize: 2,
      total: 3,
      totalPages: 2,
      hasNextPage: true,
      hasPreviousPage: false,
    });

    expect(secondPage.pagination).toEqual({
      page: 2,
      pageSize: 2,
      total: 3,
      totalPages: 2,
      hasNextPage: false,
      hasPreviousPage: true,
    });

    expect(
      firstPage.items.map((item) => item.id)
    ).toEqual([thirdId, secondId]);

    expect(secondPage.items[0].id).toBe(firstId);
  });

  it('should order audit logs from newest to oldest', async () => {
    const result = await listAuditLogs({
      entityId,
    });

    expect(
      result.items.map((item) => item.id)
    ).toEqual([
      thirdId,
      secondId,
      firstId,
    ]);
  });

  it('should retrieve an audit log by identifier', async () => {
    const result = await getAuditLogById(firstId);

    expect(result).not.toBeNull();
    expect(result?.id).toBe(firstId);
    expect(result?.action).toBe(
      'AUTH_LOGIN_SUCCESS'
    );
  });

  it('should return null for a nonexistent audit log', async () => {
    const result = await getAuditLogById(
      randomUUID()
    );

    expect(result).toBeNull();
  });

  it('should deny employee access to audit queries', async () => {
    const employee = await prisma.user.findUniqueOrThrow({
      where: {
        id: employeeId,
      },
    });

    mockGetAuthenticatedUser.mockResolvedValue({
      id: employee.id,
      supabaseId: employee.supabaseId,
      email: employee.email,
      name: employee.name,
      role: employee.role,
      active: employee.active,
    });

    await expect(
      listAuditLogs({ entityId })
    ).rejects.toMatchObject({
      name: 'AuthorizationError',
      status: 403,
    });

    await expect(
      getAuditLogById(firstId)
    ).rejects.toMatchObject({
      name: 'AuthorizationError',
      status: 403,
    });

    const deniedEvents = await prisma.auditLog.findMany({
      where: {
        actorId: employeeId,
        action: 'AUTH_ACCESS_DENIED',
      },
    });

    expect(deniedEvents).toHaveLength(2);

    for (const event of deniedEvents) {
      expect(event.redactedChanges).toEqual({
        role: 'EMPLOYEE',
        reason: 'INSUFFICIENT_PERMISSION',
        httpStatus: 403,
        status: 'DENIED',
      });
    }
  });

  it('should reject invalid query parameters', async () => {
    await expect(
      listAuditLogs({
        page: 0,
      })
    ).rejects.toBeInstanceOf(ZodError);

    await expect(
      listAuditLogs({
        pageSize: 101,
      })
    ).rejects.toBeInstanceOf(ZodError);

    await expect(
      listAuditLogs({
        dateFrom: '2025-01-12T00:00:00.000Z',
        dateTo: '2025-01-10T00:00:00.000Z',
      })
    ).rejects.toBeInstanceOf(ZodError);

    await expect(
      getAuditLogById('invalid-id')
    ).rejects.toBeInstanceOf(ZodError);
  });

  it('should expose only safe actor information', async () => {
    const result = await getAuditLogById(firstId);

    expect(result?.actor).toEqual({
      id: adminId,
      name: 'Query Test ADMIN',
      role: 'ADMIN',
    });

    expect(result?.actor).not.toHaveProperty(
      'email'
    );

    expect(result?.actor).not.toHaveProperty(
      'supabaseId'
    );
  });

  it('should deny audit queries for unauthenticated users', async () => {
    mockGetAuthenticatedUser.mockResolvedValue(null);

    await expect(
      listAuditLogs({ entityId })
    ).rejects.toMatchObject({
      name: 'AuthorizationError',
      status: 401,
    });

    await expect(
      getAuditLogById(firstId)
    ).rejects.toMatchObject({
      name: 'AuthorizationError',
      status: 401,
    });
  });

  it('should deny audit queries for inactive administrators', async () => {
    const admin = await prisma.user.update({
      where: {
        id: adminId,
      },
      data: {
        active: false,
      },
    });

    mockGetAuthenticatedUser.mockResolvedValue({
      id: admin.id,
      supabaseId: admin.supabaseId,
      email: admin.email,
      name: admin.name,
      role: admin.role,
      active: admin.active,
    });

    await expect(
      listAuditLogs({ entityId })
    ).rejects.toMatchObject({
      name: 'AuthorizationError',
      status: 401,
    });

    await expect(
      getAuditLogById(firstId)
    ).rejects.toMatchObject({
      name: 'AuthorizationError',
      status: 401,
    });
  });

  it('should enforce authorization before input validation', async () => {
    const employee = await prisma.user.findUniqueOrThrow({
      where: {
        id: employeeId,
      },
    });

    mockGetAuthenticatedUser.mockResolvedValue({
      id: employee.id,
      supabaseId: employee.supabaseId,
      email: employee.email,
      name: employee.name,
      role: employee.role,
      active: employee.active,
    });

    await expect(
      listAuditLogs({ page: 0 })
    ).rejects.toMatchObject({
      status: 403,
    });

    await expect(
      getAuditLogById('invalid-id')
    ).rejects.toMatchObject({
      status: 403,
    });
  });

  it('should return an empty page beyond available results', async () => {
    const result = await listAuditLogs({
      entityId,
      page: 10,
      pageSize: 2,
    });

    expect(result.items).toHaveLength(0);

    expect(result.pagination).toEqual({
      page: 10,
      pageSize: 2,
      total: 3,
      totalPages: 2,
      hasNextPage: false,
      hasPreviousPage: true,
    });
  });

  it('should order logs by identifier when timestamps are equal', async () => {
    await prisma.auditLog.updateMany({
      where: {
        entityId,
      },
      data: {
        createdAt: new Date(
          '2025-01-15T10:00:00.000Z'
        ),
      },
    });

    const result = await listAuditLogs({
      entityId,
    });

    const expectedIds = [
      firstId,
      secondId,
      thirdId,
    ].sort().reverse();

    expect(
      result.items.map((item) => item.id)
    ).toEqual(expectedIds);
  });
});