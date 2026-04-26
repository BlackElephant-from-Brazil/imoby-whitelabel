import { getSupabaseServer } from '@/lib/supabase/server';
import type { Database } from '@/lib/supabase/types';

export type SiteSettings = Database['public']['Tables']['site_settings']['Row'];

export async function getSiteSettings(): Promise<SiteSettings> {
  const supabase = await getSupabaseServer();
  const { data, error } = await supabase.from('site_settings').select('*').eq('id', 1).single();
  if (error || !data) {
    throw new Error('site_settings not found — run seed');
  }
  return data;
}
