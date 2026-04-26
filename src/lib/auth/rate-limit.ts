import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/lib/supabase/types';

const WINDOW_MINUTES = 15;
const RETENTION_HOURS = 24;

export async function isRateLimited(
  client: SupabaseClient<Database>,
  ip: string,
  maxFailedAttempts: number,
): Promise<boolean> {
  const cutoff = new Date(Date.now() - WINDOW_MINUTES * 60 * 1000).toISOString();
  const { count, error } = await client
    .from('auth_login_attempts')
    .select('*', { count: 'exact', head: true })
    .eq('ip', ip)
    .eq('succeeded', false)
    .gte('attempted_at', cutoff);
  if (error) throw error;
  return (count ?? 0) >= maxFailedAttempts;
}

export async function recordAttempt(
  client: SupabaseClient<Database>,
  ip: string,
  succeeded: boolean,
): Promise<void> {
  const { error } = await client.from('auth_login_attempts').insert({ ip, succeeded });
  if (error) throw error;
}

export async function cleanupOldAttempts(client: SupabaseClient<Database>): Promise<void> {
  const cutoff = new Date(Date.now() - RETENTION_HOURS * 60 * 60 * 1000).toISOString();
  await client.from('auth_login_attempts').delete().lt('attempted_at', cutoff);
}
