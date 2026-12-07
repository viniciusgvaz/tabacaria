
import {
  describe,
  it,
  expect,
  afterEach,
  vi,
} from 'vitest';

import {
  isTestDatabaseMode,
  validateDatabaseUrl,
} from '@/lib/database-config';

const validTestUrl =
  'mysql://tabacaria_test:password@127.0.0.1:3307/tabacaria_test';

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('Database Configuration', () => {
  describe('Database Mode', () => {
    it('should enable explicit test mode', () => {
      vi.stubEnv('DATABASE_MODE', 'test');
      vi.stubEnv('NODE_ENV', 'test');

      expect(isTestDatabaseMode()).toBe(true);
    });

    it('should disable test mode by default', () => {
      vi.stubEnv('DATABASE_MODE', undefined);

      expect(isTestDatabaseMode()).toBe(false);
    });

    it('should accept development mode', () => {
      vi.stubEnv('DATABASE_MODE', 'development');

      expect(isTestDatabaseMode()).toBe(false);
    });

    it('should reject an invalid database mode', () => {
      vi.stubEnv('DATABASE_MODE', 'invalid');

      expect(() => isTestDatabaseMode()).toThrow();
    });

    it('should reject test mode in production', () => {
      vi.stubEnv('DATABASE_MODE', 'test');
      vi.stubEnv('NODE_ENV', 'production');

      expect(() => isTestDatabaseMode()).toThrow();
    });
  });

  describe('Database URL Validation', () => {
    it('should accept the isolated test database', () => {
      const url = validateDatabaseUrl(
        validTestUrl,
        true
      );

      expect(url.hostname).toBe('127.0.0.1');
      expect(url.port).toBe('3307');
      expect(url.pathname).toBe('/tabacaria_test');
    });

    it.each([
      [
        'remote host',
        validTestUrl.replace(
          '127.0.0.1',
          'database.example.com'
        ),
      ],
      [
        'incorrect port',
        validTestUrl.replace('3307', '3306'),
      ],
      [
        'incorrect database',
        validTestUrl.replace(
          '/tabacaria_test',
          '/railway'
        ),
      ],
      [
        'incorrect user',
        validTestUrl.replace(
          'tabacaria_test:',
          'root:'
        ),
      ],
      [
        'incorrect protocol',
        validTestUrl.replace(
          'mysql:',
          'postgresql:'
        ),
      ],
      [
        'unexpected query parameters',
        `${validTestUrl}?sslaccept=accept_invalid_certs`,
      ],
      [
        'unexpected fragment',
        `${validTestUrl}#invalid`,
      ],
      [
        'malformed URL',
        'invalid-database-url',
      ],
    ])('should reject %s', (_, url) => {
      expect(() =>
        validateDatabaseUrl(url, true)
      ).toThrow();
    });

    it('should accept remote MySQL in normal mode', () => {
      const url = validateDatabaseUrl(
        'mysql://user:password@database.example.com:3306/development',
        false
      );

      expect(url.hostname).toBe(
        'database.example.com'
      );
    });
  });
});
