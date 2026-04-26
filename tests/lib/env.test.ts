import { describe, expect, it } from 'vitest';
import { parseServerEnv, parseClientEnv } from '@/lib/env';

describe('parseServerEnv', () => {
  it('aceita env válido', () => {
    const env = parseServerEnv({
      NEXT_PUBLIC_SUPABASE_URL: 'https://x.supabase.co',
      NEXT_PUBLIC_SUPABASE_ANON_KEY: 'anon',
      SUPABASE_SERVICE_ROLE_KEY: 'service',
      AUTH_SECRET: 'a'.repeat(32),
      GOOGLE_MAPS_API_KEY: 'gmk',
      NEXT_PUBLIC_SITE_URL: 'http://localhost:3000',
    });
    expect(env.AUTH_SECRET).toHaveLength(32);
  });

  it('falha quando AUTH_SECRET tem menos de 32 chars', () => {
    expect(() =>
      parseServerEnv({
        NEXT_PUBLIC_SUPABASE_URL: 'https://x.supabase.co',
        NEXT_PUBLIC_SUPABASE_ANON_KEY: 'anon',
        SUPABASE_SERVICE_ROLE_KEY: 'service',
        AUTH_SECRET: 'short',
        GOOGLE_MAPS_API_KEY: 'gmk',
        NEXT_PUBLIC_SITE_URL: 'http://localhost:3000',
      }),
    ).toThrow();
  });

  it('falha quando NEXT_PUBLIC_SUPABASE_URL não é URL', () => {
    expect(() =>
      parseServerEnv({
        NEXT_PUBLIC_SUPABASE_URL: 'not-a-url',
        NEXT_PUBLIC_SUPABASE_ANON_KEY: 'anon',
        SUPABASE_SERVICE_ROLE_KEY: 'service',
        AUTH_SECRET: 'a'.repeat(32),
        GOOGLE_MAPS_API_KEY: 'gmk',
        NEXT_PUBLIC_SITE_URL: 'http://localhost:3000',
      }),
    ).toThrow();
  });
});

describe('parseClientEnv', () => {
  it('aceita apenas as variáveis públicas', () => {
    const env = parseClientEnv({
      NEXT_PUBLIC_SUPABASE_URL: 'https://x.supabase.co',
      NEXT_PUBLIC_SUPABASE_ANON_KEY: 'anon',
      NEXT_PUBLIC_SITE_URL: 'http://localhost:3000',
    });
    expect(env.NEXT_PUBLIC_SUPABASE_URL).toBe('https://x.supabase.co');
  });
});
