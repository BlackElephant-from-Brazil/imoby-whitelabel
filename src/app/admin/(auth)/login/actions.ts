'use server';

import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { getSupabaseServiceRole } from '@/lib/supabase/service-role';
import { verifyPassword } from '@/lib/auth/hash';
import { signSession } from '@/lib/auth/session';
import { isRateLimited, recordAttempt, cleanupOldAttempts } from '@/lib/auth/rate-limit';
import { ADMIN_COOKIE_NAME, ADMIN_COOKIE_PATH, ADMIN_COOKIE_MAX_AGE } from '@/lib/auth/cookie';
import { serverEnv } from '@/lib/env';

const MAX_FAILED_ATTEMPTS = 5;

const schema = z.object({
  username: z.string().min(1).max(64),
  password: z.string().min(1).max(256),
});

export type LoginState = { error?: string };

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = schema.safeParse({
    username: formData.get('username'),
    password: formData.get('password'),
  });
  if (!parsed.success) return { error: 'Credenciais inválidas' };

  const headerStore = await headers();
  const ip = headerStore.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';

  const sb = getSupabaseServiceRole();

  cleanupOldAttempts(sb).catch(() => {});

  if (await isRateLimited(sb, ip, MAX_FAILED_ATTEMPTS)) {
    return { error: 'Muitas tentativas. Tente novamente em alguns minutos.' };
  }

  const { data: cred, error } = await sb
    .from('admin_credentials')
    .select('username, password_hash')
    .eq('id', 1)
    .single();
  if (error || !cred) {
    await recordAttempt(sb, ip, false);
    return { error: 'Credenciais inválidas' };
  }

  if (
    cred.username !== parsed.data.username ||
    !(await verifyPassword(parsed.data.password, cred.password_hash))
  ) {
    await recordAttempt(sb, ip, false);
    return { error: 'Credenciais inválidas' };
  }

  await recordAttempt(sb, ip, true);

  const env = serverEnv();
  const token = await signSession({ sub: 'admin' }, env.AUTH_SECRET, ADMIN_COOKIE_MAX_AGE);

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: ADMIN_COOKIE_PATH,
    maxAge: ADMIN_COOKIE_MAX_AGE,
  });

  redirect('/admin');
}
