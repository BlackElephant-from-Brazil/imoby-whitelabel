import { cookies } from 'next/headers';
import { ADMIN_COOKIE_NAME } from './cookie';
import { verifySession, type SessionPayload } from './session';
import { serverEnv } from '@/lib/env';

export async function getSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const env = serverEnv();
    return await verifySession(token, env.AUTH_SECRET);
  } catch {
    return null;
  }
}
