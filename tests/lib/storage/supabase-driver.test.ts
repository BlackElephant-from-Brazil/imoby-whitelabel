import { describe, expect, it, vi } from 'vitest';
import { SupabaseStorageDriver } from '@/lib/storage/supabase-driver';

function makeMockClient() {
  const upload = vi.fn().mockResolvedValue({ data: { path: 'abc/file.png' }, error: null });
  const remove = vi.fn().mockResolvedValue({ data: null, error: null });
  const getPublicUrl = vi.fn().mockReturnValue({
    data: { publicUrl: 'https://x.supabase.co/storage/v1/object/public/site/abc/file.png' },
  });
  const createSignedUrl = vi
    .fn()
    .mockResolvedValue({ data: { signedUrl: 'https://signed.example/x' }, error: null });
  const from = vi.fn().mockReturnValue({ upload, remove, getPublicUrl, createSignedUrl });
  return {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    client: { storage: { from } } as any,
    upload,
    remove,
    getPublicUrl,
    createSignedUrl,
    from,
  };
}

describe('SupabaseStorageDriver', () => {
  it('faz upload e retorna path + url pública', async () => {
    const m = makeMockClient();
    const driver = new SupabaseStorageDriver(m.client);
    const blob = new Blob(['hi'], { type: 'image/png' });
    const result = await driver.upload('site', 'abc/file.png', blob);
    expect(m.from).toHaveBeenCalledWith('site');
    expect(m.upload).toHaveBeenCalledWith('abc/file.png', blob, expect.any(Object));
    expect(result.path).toBe('abc/file.png');
    expect(result.url).toContain('public');
  });

  it('deleta arquivo', async () => {
    const m = makeMockClient();
    const driver = new SupabaseStorageDriver(m.client);
    await driver.delete('site', 'abc/file.png');
    expect(m.remove).toHaveBeenCalledWith(['abc/file.png']);
  });

  it('retorna URL pública', () => {
    const m = makeMockClient();
    const driver = new SupabaseStorageDriver(m.client);
    const url = driver.getPublicUrl('site', 'abc/file.png');
    expect(url).toContain('public');
  });

  it('retorna signed URL', async () => {
    const m = makeMockClient();
    const driver = new SupabaseStorageDriver(m.client);
    const url = await driver.getSignedUrl('site', 'abc/file.png', 60);
    expect(url).toBe('https://signed.example/x');
    expect(m.createSignedUrl).toHaveBeenCalledWith('abc/file.png', 60);
  });
});
