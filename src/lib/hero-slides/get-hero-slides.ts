import { getSupabaseServer } from '@/lib/supabase/server';
import { getSupabaseServiceRole } from '@/lib/supabase/service-role';
import type { Database } from '@/lib/supabase/types';

export type HeroSlide = Database['public']['Tables']['hero_slides']['Row'];

/** Public-facing: only active slides, ordered. */
export async function getActiveHeroSlides(): Promise<HeroSlide[]> {
  const supabase = await getSupabaseServer();
  const { data, error } = await supabase
    .from('hero_slides')
    .select('*')
    .eq('is_active', true)
    .order('sort_order', { ascending: true });
  if (error) return [];
  return data ?? [];
}

/** Admin-facing: all slides. Uses service-role to bypass RLS just in case. */
export async function getAllHeroSlides(): Promise<HeroSlide[]> {
  const sb = getSupabaseServiceRole();
  const { data, error } = await sb
    .from('hero_slides')
    .select('*')
    .order('sort_order', { ascending: true });
  if (error) return [];
  return data ?? [];
}
