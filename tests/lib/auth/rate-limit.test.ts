import { describe, expect, it, vi } from 'vitest';
import { isRateLimited, recordAttempt, cleanupOldAttempts } from '@/lib/auth/rate-limit';

function makeClient(failedCount: number) {
  const insert = vi.fn().mockResolvedValue({ error: null });
  const lt = vi.fn().mockResolvedValue({ error: null });
  const del = vi.fn().mockReturnValue({ lt });

  const gte = vi.fn().mockResolvedValue({ count: failedCount, error: null });
  const eqSucceeded = vi.fn().mockReturnValue({ gte });
  const eqIp = vi.fn().mockReturnValue({ eq: eqSucceeded });
  const select = vi.fn().mockReturnValue({ eq: eqIp });

  const from = vi.fn().mockImplementation(() => ({
    insert,
    select,
    delete: del,
  }));

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return { client: { from } as any, insert, from };
}

describe('rate-limit', () => {
  it('isRateLimited retorna false abaixo do limite', async () => {
    const m = makeClient(4);
    expect(await isRateLimited(m.client, '1.1.1.1', 5)).toBe(false);
  });

  it('isRateLimited retorna true no/acima do limite', async () => {
    const m = makeClient(5);
    expect(await isRateLimited(m.client, '1.1.1.1', 5)).toBe(true);
  });

  it('recordAttempt insere linha', async () => {
    const m = makeClient(0);
    await recordAttempt(m.client, '1.1.1.1', false);
    expect(m.insert).toHaveBeenCalledWith({ ip: '1.1.1.1', succeeded: false });
  });

  it('cleanupOldAttempts roda sem erro', async () => {
    const m = makeClient(0);
    await expect(cleanupOldAttempts(m.client)).resolves.not.toThrow();
  });
});
