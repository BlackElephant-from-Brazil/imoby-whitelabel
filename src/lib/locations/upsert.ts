import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/lib/supabase/types';
import { normalizeName, slugify } from '@/lib/places/normalize';

type Sb = SupabaseClient<Database>;

export type CityInput = {
  name: string;
  state_code: string;
  country_code?: string;
};

export type NeighborhoodInput = {
  city_id: string;
  name: string;
};

/**
 * Insert or fetch a city by (country_code, state_code, normalized).
 * Returns the city id. Uses the unique index for dedup.
 */
export async function upsertCity(sb: Sb, input: CityInput): Promise<string> {
  const country_code = (input.country_code || 'BR').toUpperCase();
  const state_code = input.state_code.trim().toUpperCase();
  const name = input.name.trim();
  const normalized = normalizeName(name);
  const slug = slugify(name);

  // Try fetch first to avoid bumping the auto-id sequence on every save.
  const { data: existing, error: fetchErr } = await sb
    .from('cities')
    .select('id')
    .eq('country_code', country_code)
    .eq('state_code', state_code)
    .eq('normalized', normalized)
    .maybeSingle();
  if (fetchErr) throw fetchErr;
  if (existing) return existing.id;

  const { data: inserted, error: insertErr } = await sb
    .from('cities')
    .insert({ name, state_code, country_code, slug, normalized })
    .select('id')
    .single();
  if (insertErr) {
    // Race-condition safety: if a parallel insert happened, retry the fetch.
    const { data: retry } = await sb
      .from('cities')
      .select('id')
      .eq('country_code', country_code)
      .eq('state_code', state_code)
      .eq('normalized', normalized)
      .single();
    if (retry) return retry.id;
    throw insertErr;
  }
  return inserted.id;
}

/**
 * Insert or fetch a neighborhood by (city_id, normalized).
 */
export async function upsertNeighborhood(sb: Sb, input: NeighborhoodInput): Promise<string> {
  const name = input.name.trim();
  const normalized = normalizeName(name);
  const slug = slugify(name);

  const { data: existing, error: fetchErr } = await sb
    .from('neighborhoods')
    .select('id')
    .eq('city_id', input.city_id)
    .eq('normalized', normalized)
    .maybeSingle();
  if (fetchErr) throw fetchErr;
  if (existing) return existing.id;

  const { data: inserted, error: insertErr } = await sb
    .from('neighborhoods')
    .insert({ city_id: input.city_id, name, slug, normalized })
    .select('id')
    .single();
  if (insertErr) {
    const { data: retry } = await sb
      .from('neighborhoods')
      .select('id')
      .eq('city_id', input.city_id)
      .eq('normalized', normalized)
      .single();
    if (retry) return retry.id;
    throw insertErr;
  }
  return inserted.id;
}

/**
 * Convenience: given the place form data (street/city/state/neighborhood),
 * upsert both and return the neighborhood_id (FK on properties).
 */
export async function ensureLocation(
  sb: Sb,
  input: { city: string; state: string; country?: string; neighborhood: string | null },
): Promise<{ city_id: string; neighborhood_id: string | null }> {
  if (!input.city.trim() || !input.state.trim()) {
    throw new Error('Cidade e estado são obrigatórios');
  }
  const city_id = await upsertCity(sb, {
    name: input.city,
    state_code: input.state,
    country_code: input.country || 'BR',
  });
  if (!input.neighborhood || !input.neighborhood.trim()) {
    return { city_id, neighborhood_id: null };
  }
  const neighborhood_id = await upsertNeighborhood(sb, {
    city_id,
    name: input.neighborhood,
  });
  return { city_id, neighborhood_id };
}
