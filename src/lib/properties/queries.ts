import { getSupabaseServer } from '@/lib/supabase/server';
import { getSupabaseServiceRole } from '@/lib/supabase/service-role';
import type { Database, Amenity, PropertyStatus } from '@/lib/supabase/types';

export type PropertyRow = Database['public']['Tables']['properties']['Row'];
export type PropertyImageRow = Database['public']['Tables']['property_images']['Row'];

export type AdminListFilters = {
  status?: PropertyStatus | 'all';
  finalidade?: 'rent' | 'sale' | 'all';
  category?: 'all' | Database['public']['Enums']['property_category'];
  q?: string;
  page?: number;
  pageSize?: number;
};

export type PropertyListItem = PropertyRow & {
  cover: PropertyImageRow | null;
  city_name: string | null;
  neighborhood_name: string | null;
};

async function attachListMeta(
  sb: ReturnType<typeof getSupabaseServiceRole>,
  rows: PropertyRow[],
): Promise<PropertyListItem[]> {
  if (rows.length === 0) return [];
  const ids = rows.map((r) => r.id);
  const neighborhoodIds = rows
    .map((r) => r.neighborhood_id)
    .filter((id): id is string => Boolean(id));

  const [{ data: covers }, { data: neighborhoods }] = await Promise.all([
    sb
      .from('property_images')
      .select('*')
      .in('property_id', ids)
      .eq('is_cover', true),
    neighborhoodIds.length > 0
      ? sb
          .from('neighborhoods')
          .select('id, name, city:cities(id, name)')
          .in('id', neighborhoodIds)
      : Promise.resolve({ data: [] as never[] }),
  ]);

  const coverByProperty = new Map<string, PropertyImageRow>();
  (covers ?? []).forEach((c) => coverByProperty.set(c.property_id, c));

  type NbWithCity = { id: string; name: string; city: { id: string; name: string } | null };
  const nbById = new Map<string, NbWithCity>();
  ((neighborhoods ?? []) as unknown as NbWithCity[]).forEach((nb) => nbById.set(nb.id, nb));

  return rows.map((row) => {
    const nb = row.neighborhood_id ? nbById.get(row.neighborhood_id) : null;
    return {
      ...row,
      cover: coverByProperty.get(row.id) ?? null,
      city_name: nb?.city?.name ?? null,
      neighborhood_name: nb?.name ?? null,
    };
  });
}

/** Admin listing with filters. */
export async function listAdminProperties(
  filters: AdminListFilters = {},
): Promise<{ items: PropertyListItem[]; total: number; page: number; pageSize: number }> {
  const sb = getSupabaseServiceRole();
  const page = Math.max(1, filters.page ?? 1);
  const pageSize = Math.min(100, Math.max(5, filters.pageSize ?? 25));
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = sb
    .from('properties')
    .select('*', { count: 'exact' })
    .order('updated_at', { ascending: false })
    .range(from, to);

  if (filters.status && filters.status !== 'all') {
    query = query.eq('status', filters.status);
  }
  if (filters.finalidade === 'rent') query = query.eq('for_rent', true);
  if (filters.finalidade === 'sale') query = query.eq('for_sale', true);
  if (filters.category && filters.category !== 'all') {
    query = query.eq('category', filters.category);
  }
  if (filters.q && filters.q.trim()) {
    const term = `%${filters.q.trim()}%`;
    query = query.or(`title.ilike.${term},code.ilike.${term}`);
  }

  const { data, count, error } = await query;
  if (error) throw error;
  const items = await attachListMeta(sb, data ?? []);
  return { items, total: count ?? 0, page, pageSize };
}

/** Admin: full property by id with images and amenities. */
export async function getAdminPropertyById(id: string): Promise<{
  property: PropertyRow;
  images: PropertyImageRow[];
  amenities: Amenity[];
  city_name: string | null;
  state_code: string | null;
  neighborhood_name: string | null;
} | null> {
  const sb = getSupabaseServiceRole();
  const { data: property, error } = await sb
    .from('properties')
    .select('*')
    .eq('id', id)
    .maybeSingle();
  if (error || !property) return null;

  const [{ data: images }, { data: amen }] = await Promise.all([
    sb.from('property_images').select('*').eq('property_id', id).order('sort_order'),
    sb.from('property_amenities').select('amenity').eq('property_id', id),
  ]);

  let city_name: string | null = null;
  let state_code: string | null = null;
  let neighborhood_name: string | null = null;
  if (property.neighborhood_id) {
    const { data: nb } = await sb
      .from('neighborhoods')
      .select('name, city:cities(name, state_code)')
      .eq('id', property.neighborhood_id)
      .maybeSingle();
    type NbResult = { name: string; city: { name: string; state_code: string } | null } | null;
    const nbData = nb as NbResult;
    neighborhood_name = nbData?.name ?? null;
    city_name = nbData?.city?.name ?? null;
    state_code = nbData?.city?.state_code ?? null;
  }

  return {
    property,
    images: images ?? [],
    amenities: (amen ?? []).map((a) => a.amenity),
    city_name,
    state_code,
    neighborhood_name,
  };
}

/** Public: featured properties for the home grid. */
export async function getFeaturedProperties(
  purpose: 'rent' | 'sale',
  limit = 8,
): Promise<PropertyListItem[]> {
  const sb = await getSupabaseServer();
  const purposeColumn = purpose === 'rent' ? 'for_rent' : 'for_sale';
  const { data, error } = await sb
    .from('properties')
    .select('*')
    .not('published_at', 'is', null)
    .eq(purposeColumn, true)
    .eq('is_featured', true)
    .order('updated_at', { ascending: false })
    .limit(limit);
  if (error || !data) return [];
  // Use service-role for image+location attachments (anon RLS would also work, but service is faster here).
  const sbAdmin = getSupabaseServiceRole();
  return attachListMeta(sbAdmin, data);
}

/** Public: single main featured property (or null if none). */
export async function getMainFeaturedProperty(): Promise<PropertyListItem | null> {
  const sb = await getSupabaseServer();
  const { data, error } = await sb
    .from('properties')
    .select('*')
    .not('published_at', 'is', null)
    .eq('is_main_featured', true)
    .limit(1);
  if (error || !data || data.length === 0) return null;
  const sbAdmin = getSupabaseServiceRole();
  const items = await attachListMeta(sbAdmin, data);
  return items[0] ?? null;
}
