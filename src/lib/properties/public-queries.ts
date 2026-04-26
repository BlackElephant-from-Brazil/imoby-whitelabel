import { getSupabaseServiceRole } from '@/lib/supabase/service-role';
import type { Amenity } from '@/lib/supabase/types';
import type { PropertyImageRow, PropertyListItem, PropertyRow } from './queries';
import type { PublicFilters } from './filter-parser';

const PAGE_SIZE = 12;

type CityLite = { id: string; name: string; state_code: string; slug: string };
type NeighborhoodLite = { id: string; name: string; slug: string };

/**
 * Distinct cities that have at least one published property.
 * Uses service-role since this runs server-side and we don't need RLS context.
 */
export async function getPublishedCities(): Promise<CityLite[]> {
  const sb = getSupabaseServiceRole();
  const { data, error } = await sb
    .from('properties')
    .select('neighborhood_id')
    .not('neighborhood_id', 'is', null)
    .not('published_at', 'is', null)
    .limit(2000);
  if (error || !data) return [];
  const nbIds = Array.from(
    new Set(data.map((r) => r.neighborhood_id).filter((v): v is string => Boolean(v))),
  );
  if (nbIds.length === 0) return [];
  const { data: nbs } = await sb.from('neighborhoods').select('city_id').in('id', nbIds);
  const cityIds = Array.from(new Set((nbs ?? []).map((n) => n.city_id)));
  if (cityIds.length === 0) return [];
  const { data: cities } = await sb
    .from('cities')
    .select('id, name, state_code, slug')
    .in('id', cityIds)
    .order('name');
  return (cities ?? []) as CityLite[];
}

/**
 * Distinct neighborhoods (with at least one published property) for a given city slug.
 */
export async function getPublishedNeighborhoods(citySlug: string): Promise<NeighborhoodLite[]> {
  const sb = getSupabaseServiceRole();
  const { data: city } = await sb.from('cities').select('id').eq('slug', citySlug).maybeSingle();
  if (!city) return [];
  // Get all neighborhoods of that city, then filter to those that have at least one published property.
  const { data: nbs } = await sb
    .from('neighborhoods')
    .select('id, name, slug')
    .eq('city_id', city.id);
  if (!nbs || nbs.length === 0) return [];
  const ids = nbs.map((n) => n.id);
  const { data: hasProps } = await sb
    .from('properties')
    .select('neighborhood_id')
    .in('neighborhood_id', ids)
    .not('published_at', 'is', null);
  const usedIds = new Set((hasProps ?? []).map((r) => r.neighborhood_id));
  return nbs.filter((n) => usedIds.has(n.id)).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
}

async function attachListMetaPublic(rows: PropertyRow[]): Promise<PropertyListItem[]> {
  if (rows.length === 0) return [];
  const sb = getSupabaseServiceRole();
  const ids = rows.map((r) => r.id);
  const nbIds = rows.map((r) => r.neighborhood_id).filter((v): v is string => Boolean(v));

  const [{ data: covers }, { data: nbs }] = await Promise.all([
    sb.from('property_images').select('*').in('property_id', ids).eq('is_cover', true),
    nbIds.length > 0
      ? sb.from('neighborhoods').select('id, name, city:cities(name)').in('id', nbIds)
      : Promise.resolve({ data: [] as never[] }),
  ]);

  const coverByProperty = new Map<string, PropertyImageRow>();
  (covers ?? []).forEach((c) => coverByProperty.set(c.property_id, c));

  type NbWithCity = { id: string; name: string; city: { name: string } | null };
  const nbById = new Map<string, NbWithCity>();
  ((nbs ?? []) as unknown as NbWithCity[]).forEach((nb) => nbById.set(nb.id, nb));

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

/**
 * Public search with all filters from the URL.
 */
export async function searchPublishedProperties(filters: PublicFilters): Promise<{
  items: PropertyListItem[];
  total: number;
  page: number;
  pageSize: number;
}> {
  const sb = getSupabaseServiceRole();
  const page = Math.max(1, filters.pagina);
  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  // Resolve cidade/bairros slugs to ids first.
  let cityId: string | null = null;
  let neighborhoodIds: string[] | null = null;
  if (filters.cidadeSlug) {
    const { data: city } = await sb
      .from('cities')
      .select('id')
      .eq('slug', filters.cidadeSlug)
      .maybeSingle();
    if (!city) {
      return { items: [], total: 0, page, pageSize: PAGE_SIZE };
    }
    cityId = city.id;

    if (filters.bairrosSlugs.length > 0) {
      const { data: nbs } = await sb
        .from('neighborhoods')
        .select('id')
        .eq('city_id', cityId)
        .in('slug', filters.bairrosSlugs);
      neighborhoodIds = (nbs ?? []).map((n) => n.id);
      if (neighborhoodIds.length === 0) {
        return { items: [], total: 0, page, pageSize: PAGE_SIZE };
      }
    } else {
      const { data: nbs } = await sb.from('neighborhoods').select('id').eq('city_id', cityId);
      neighborhoodIds = (nbs ?? []).map((n) => n.id);
      if (neighborhoodIds.length === 0) {
        return { items: [], total: 0, page, pageSize: PAGE_SIZE };
      }
    }
  }

  // Filter by amenities first if requested (separate intersection to keep it simple).
  let propertyIdsByAmenity: string[] | null = null;
  if (filters.comodidades.length > 0) {
    const { data: amenRows } = await sb
      .from('property_amenities')
      .select('property_id, amenity')
      .in('amenity', filters.comodidades);
    const counts = new Map<string, number>();
    (amenRows ?? []).forEach((r) =>
      counts.set(r.property_id, (counts.get(r.property_id) ?? 0) + 1),
    );
    propertyIdsByAmenity = Array.from(counts.entries())
      .filter(([, n]) => n >= filters.comodidades.length)
      .map(([id]) => id);
    if (propertyIdsByAmenity.length === 0) {
      return { items: [], total: 0, page, pageSize: PAGE_SIZE };
    }
  }

  let query = sb
    .from('properties')
    .select('*', { count: 'exact' })
    .not('published_at', 'is', null)
    .range(from, to);

  if (filters.finalidade === 'alugar') query = query.eq('for_rent', true);
  if (filters.finalidade === 'comprar') query = query.eq('for_sale', true);
  if (filters.categoria) query = query.eq('category', filters.categoria);
  if (filters.tipos.length > 0) query = query.in('type', filters.tipos);
  if (neighborhoodIds) query = query.in('neighborhood_id', neighborhoodIds);
  if (propertyIdsByAmenity) query = query.in('id', propertyIdsByAmenity);
  if (filters.precoMin !== null) {
    if (filters.finalidade === 'alugar') query = query.gte('rent_price', filters.precoMin);
    else if (filters.finalidade === 'comprar') query = query.gte('sale_price', filters.precoMin);
  }
  if (filters.precoMax !== null) {
    if (filters.finalidade === 'alugar') query = query.lte('rent_price', filters.precoMax);
    else if (filters.finalidade === 'comprar') query = query.lte('sale_price', filters.precoMax);
  }
  if (filters.quartosMin) query = query.gte('bedrooms', filters.quartosMin);
  if (filters.banheirosMin) query = query.gte('bathrooms', filters.banheirosMin);
  if (filters.vagasMin) query = query.gte('parking_spaces', filters.vagasMin);
  if (filters.areaMin !== null) query = query.gte('area_total', filters.areaMin);
  if (filters.areaMax !== null) query = query.lte('area_total', filters.areaMax);

  if (filters.q.trim()) {
    const term = `%${filters.q.trim()}%`;
    query = query.or(`title.ilike.${term},description.ilike.${term},code.ilike.${term}`);
  }

  switch (filters.ordem) {
    case 'maior_preco':
      query =
        filters.finalidade === 'alugar'
          ? query.order('rent_price', { ascending: false, nullsFirst: false })
          : query.order('sale_price', { ascending: false, nullsFirst: false });
      break;
    case 'menor_preco':
      query =
        filters.finalidade === 'alugar'
          ? query.order('rent_price', { ascending: true, nullsFirst: false })
          : query.order('sale_price', { ascending: true, nullsFirst: false });
      break;
    case 'maior_area':
      query = query.order('area_total', { ascending: false, nullsFirst: false });
      break;
    default:
      query = query.order('updated_at', { ascending: false });
  }

  const { data, count, error } = await query;
  if (error) {
    return { items: [], total: 0, page, pageSize: PAGE_SIZE };
  }
  const items = await attachListMetaPublic(data ?? []);
  return { items, total: count ?? 0, page, pageSize: PAGE_SIZE };
}

/**
 * Detail view by slug. Returns null if not found or unpublished.
 */
export async function getPublishedPropertyBySlug(slug: string): Promise<{
  property: PropertyRow;
  images: PropertyImageRow[];
  amenities: Amenity[];
  city_name: string | null;
  state_code: string | null;
  neighborhood_name: string | null;
} | null> {
  const sb = getSupabaseServiceRole();
  const { data: property } = await sb
    .from('properties')
    .select('*')
    .eq('slug', slug)
    .not('published_at', 'is', null)
    .maybeSingle();
  if (!property) return null;

  const [{ data: images }, { data: amen }] = await Promise.all([
    sb
      .from('property_images')
      .select('*')
      .eq('property_id', property.id)
      .order('sort_order', { ascending: true }),
    sb.from('property_amenities').select('amenity').eq('property_id', property.id),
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

/**
 * All published slugs for sitemap.
 */
export async function getAllPublishedSlugs(): Promise<{ slug: string; updated_at: string }[]> {
  const sb = getSupabaseServiceRole();
  const { data } = await sb
    .from('properties')
    .select('slug, updated_at')
    .not('published_at', 'is', null);
  return (data ?? []) as { slug: string; updated_at: string }[];
}

export type { CityLite, NeighborhoodLite };
