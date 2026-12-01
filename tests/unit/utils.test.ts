import { describe, expect, it } from 'vitest';
import { cn } from '@/lib/utils';

describe('Utilitário cn', () => {
  it('deve combinar classes CSS', () => {
    expect(cn('text-sm', 'font-bold')).toBe('text-sm font-bold');
  });

  it('deve resolver conflitos entre classes Tailwind', () => {
    expect(cn('p-2', 'p-4')).toBe('p-4');
  });

  it('deve ignorar valores condicionais falsos', () => {
    expect(cn('text-sm', false, null, undefined)).toBe('text-sm');
  });
});
