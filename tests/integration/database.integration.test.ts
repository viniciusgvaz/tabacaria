
import {
  describe,
  it,
  expect,
} from 'vitest';

import { prisma } from '@/lib/prisma';

describe('MySQL - Integration Environment', () => {
  it('should connect to the real MySQL database', async () => {
    const result = await prisma.$queryRaw<
      Array<{ connected: number | bigint }>
    >`SELECT 1 AS connected`;

    expect(
      Number(result[0].connected)
    ).toBe(1);
  });

  it('should use the isolated test database', async () => {
    const result = await prisma.$queryRaw<
      Array<{ databaseName: string }>
    >`SELECT DATABASE() AS databaseName`;

    expect(result[0].databaseName).toBe(
      'tabacaria_test'
    );
  });

  it('should contain all expected tables', async () => {
    const result = await prisma.$queryRaw<
      Array<{ total: bigint }>
    >`
      SELECT COUNT(*) AS total
      FROM information_schema.tables
      WHERE table_schema = DATABASE()
      AND table_type = 'BASE TABLE'
    `;

    expect(
      Number(result[0].total)
    ).toBe(26);
  });

  it('should access the audit logs table', async () => {
    const total = await prisma.auditLog.count();

    expect(total).toBeGreaterThanOrEqual(0);
  });

  it('should have both migrations applied', async () => {
    const result = await prisma.$queryRaw<
      Array<{ migration_name: string }>
    >`
      SELECT migration_name
      FROM _prisma_migrations
      WHERE finished_at IS NOT NULL
      AND rolled_back_at IS NULL
    `;

    const migrations = result.map(
      (item) => item.migration_name
    );

    expect(migrations).toContain('0_init');

    expect(migrations).toContain(
      '1_password_recovery'
    );
  });
});
