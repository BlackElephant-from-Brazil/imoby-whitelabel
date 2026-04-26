import { describe, expect, it } from 'vitest';
import { hashPassword, verifyPassword } from '@/lib/auth/hash';

describe('hashPassword / verifyPassword', () => {
  it('verifyPassword retorna true para senha correta', async () => {
    const hash = await hashPassword('secret123');
    expect(await verifyPassword('secret123', hash)).toBe(true);
  });

  it('verifyPassword retorna false para senha errada', async () => {
    const hash = await hashPassword('secret123');
    expect(await verifyPassword('wrong', hash)).toBe(false);
  });

  it('hashPassword gera hashes diferentes para a mesma senha (salt diferente)', async () => {
    const a = await hashPassword('same');
    const b = await hashPassword('same');
    expect(a).not.toBe(b);
  });
});
