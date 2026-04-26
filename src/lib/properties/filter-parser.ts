import { ALL_AMENITIES, ALL_CATEGORIES, ALL_TYPES } from './constants';
import type { Amenity, PropertyCategory, PropertyType } from '@/lib/supabase/types';

export type SortKey = 'recentes' | 'maior_preco' | 'menor_preco' | 'maior_area';
export const SORT_KEYS: SortKey[] = ['recentes', 'maior_preco', 'menor_preco', 'maior_area'];
export const SORT_LABELS: Record<SortKey, string> = {
  recentes: 'Mais recentes',
  maior_preco: 'Maior preço',
  menor_preco: 'Menor preço',
  maior_area: 'Maior área',
};

export type PublicFilters = {
  finalidade: 'alugar' | 'comprar' | null;
  categoria: PropertyCategory | null;
  tipos: PropertyType[];
  cidadeSlug: string | null;
  bairrosSlugs: string[];
  precoMin: number | null;
  precoMax: number | null;
  quartosMin: number | null;
  banheirosMin: number | null;
  vagasMin: number | null;
  areaMin: number | null;
  areaMax: number | null;
  comodidades: Amenity[];
  q: string;
  ordem: SortKey;
  pagina: number;
};

const intOrNull = (v: string | undefined): number | null => {
  if (!v) return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : null;
};

const numOrNull = (v: string | undefined): number | null => {
  if (!v) return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : null;
};

export function parsePublicFilters(
  searchParams: Record<string, string | string[] | undefined>,
): PublicFilters {
  const get = (k: string): string | undefined => {
    const v = searchParams[k];
    return Array.isArray(v) ? v[0] : v;
  };

  const finalidadeRaw = get('finalidade');
  const finalidade =
    finalidadeRaw === 'alugar' || finalidadeRaw === 'comprar' ? finalidadeRaw : null;

  const catRaw = get('categoria');
  const categoria = (ALL_CATEGORIES as string[]).includes(catRaw ?? '')
    ? (catRaw as PropertyCategory)
    : null;

  const tiposRaw = (get('tipo') ?? '').split(',').filter(Boolean);
  const tipos = tiposRaw.filter((t): t is PropertyType => (ALL_TYPES as string[]).includes(t));

  const comodidadesRaw = (get('comodidades') ?? '').split(',').filter(Boolean);
  const comodidades = comodidadesRaw.filter((a): a is Amenity =>
    (ALL_AMENITIES as string[]).includes(a),
  );

  const ordemRaw = get('ordem');
  const ordem = (SORT_KEYS as string[]).includes(ordemRaw ?? '')
    ? (ordemRaw as SortKey)
    : 'recentes';

  const cidadeSlug = get('cidade')?.trim() || null;
  const bairrosSlugs = (get('bairro') ?? '').split(',').filter(Boolean);

  return {
    finalidade,
    categoria,
    tipos,
    cidadeSlug,
    bairrosSlugs,
    precoMin: numOrNull(get('precoMin')),
    precoMax: numOrNull(get('precoMax')),
    quartosMin: intOrNull(get('quartos')),
    banheirosMin: intOrNull(get('banheiros')),
    vagasMin: intOrNull(get('vagas')),
    areaMin: numOrNull(get('areaMin')),
    areaMax: numOrNull(get('areaMax')),
    comodidades,
    q: (get('q') ?? '').trim(),
    ordem,
    pagina: Math.max(1, intOrNull(get('pagina')) ?? 1),
  };
}

/**
 * Serialize PublicFilters back to URLSearchParams for client navigation.
 * Empty/default values are omitted to keep URLs clean.
 */
export function serializeFilters(f: Partial<PublicFilters>): string {
  const p = new URLSearchParams();
  if (f.finalidade) p.set('finalidade', f.finalidade);
  if (f.categoria) p.set('categoria', f.categoria);
  if (f.tipos && f.tipos.length > 0) p.set('tipo', f.tipos.join(','));
  if (f.cidadeSlug) p.set('cidade', f.cidadeSlug);
  if (f.bairrosSlugs && f.bairrosSlugs.length > 0) p.set('bairro', f.bairrosSlugs.join(','));
  if (f.precoMin !== null && f.precoMin !== undefined) p.set('precoMin', String(f.precoMin));
  if (f.precoMax !== null && f.precoMax !== undefined) p.set('precoMax', String(f.precoMax));
  if (f.quartosMin) p.set('quartos', String(f.quartosMin));
  if (f.banheirosMin) p.set('banheiros', String(f.banheirosMin));
  if (f.vagasMin) p.set('vagas', String(f.vagasMin));
  if (f.areaMin !== null && f.areaMin !== undefined) p.set('areaMin', String(f.areaMin));
  if (f.areaMax !== null && f.areaMax !== undefined) p.set('areaMax', String(f.areaMax));
  if (f.comodidades && f.comodidades.length > 0) p.set('comodidades', f.comodidades.join(','));
  if (f.q && f.q.trim()) p.set('q', f.q.trim());
  if (f.ordem && f.ordem !== 'recentes') p.set('ordem', f.ordem);
  if (f.pagina && f.pagina > 1) p.set('pagina', String(f.pagina));
  return p.toString();
}
