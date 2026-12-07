
import { config } from 'dotenv';
import { resolve } from 'node:path';
import {
  afterAll,
  vi,
} from 'vitest';

import {
  isTestDatabaseMode,
  validateDatabaseUrl,
} from '../../src/lib/database-config';

vi.mock('server-only', () => ({}));

if (process.env.NODE_ENV !== 'test') {
  throw new Error(
    'Testes de integracao exigem NODE_ENV=test.'
  );
}

const result = config({
  path: resolve(process.cwd(), '.env.test'),
  override: true,
});

if (
  result.error ||
  !result.parsed?.DATABASE_URL
) {
  throw new Error(
    'DATABASE_URL ausente no arquivo .env.test.'
  );
}

process.env.DATABASE_MODE = 'test';

if (!isTestDatabaseMode()) {
  throw new Error(
    'Modo de testes nao ativado.'
  );
}

validateDatabaseUrl(
  process.env.DATABASE_URL!,
  true
);

const { prisma } = await import(
  '../../src/lib/prisma'
);

afterAll(async () => {
  await prisma.$disconnect();
});
