import { describe, expect, it } from 'vitest';
import { signSession, verifySession } from '@/lib/auth/session';

const SECRET = 'a'.repeat(32);

describe('signSession / verifySession', () => {
  it('roundtrip preserva subject', async () => {
    const token = await signSession({ sub: 'admin' }, SECRET, 60);
    const payload = await verifySession(token, SECRET);
    expect(payload.sub).toBe('admin');
  });

  it('rejeita token assinado com outra chave', async () => {
    const token = await signSession({ sub: 'admin' }, SECRET, 60);
    await expect(verifySession(token, 'b'.repeat(32))).rejects.toThrow();
  });

  it('rejeita token expirado', async () => {
    const token = await signSession({ sub: 'admin' }, SECRET, -1);
    await expect(verifySession(token, SECRET)).rejects.toThrow();
  });
});
