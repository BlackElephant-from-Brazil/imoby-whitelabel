import type { Amenity, PropertyCategory, PropertyStatus, PropertyType } from '@/lib/supabase/types';

export const CATEGORY_LABELS: Record<PropertyCategory, string> = {
  residential: 'Residencial',
  commercial: 'Comercial',
  mixed: 'Misto',
};

export const TYPE_LABELS: Record<PropertyType, string> = {
  apartment: 'Apartamento',
  penthouse: 'Cobertura',
  house: 'Casa',
  townhouse: 'Sobrado',
  studio: 'Kitnet/Studio',
  commercial_room: 'Sala Comercial',
  store: 'Loja',
  warehouse: 'Galpão/Depósito',
  land: 'Terreno',
  farm: 'Chácara/Sítio',
};

export const TYPES_BY_CATEGORY: Record<PropertyCategory, PropertyType[]> = {
  residential: ['apartment', 'penthouse', 'house', 'townhouse', 'studio'],
  commercial: ['commercial_room', 'store', 'warehouse'],
  mixed: ['land', 'farm'],
};

export const STATUS_LABELS: Record<PropertyStatus, string> = {
  available: 'Disponível',
  reserved: 'Reservado',
  rented: 'Alugado',
  sold: 'Vendido',
  inactive: 'Arquivado',
};

export const AMENITY_LABELS: Record<Amenity, string> = {
  pool: 'Piscina',
  barbecue: 'Churrasqueira',
  gym: 'Academia',
  concierge_24h: 'Portaria 24h',
  elevator: 'Elevador',
  party_room: 'Salão de Festas',
  playground: 'Playground',
  furnished: 'Mobiliado',
  pet_friendly: 'Aceita Pets',
  air_conditioning: 'Ar-condicionado',
};

export const ALL_TYPES = Object.keys(TYPE_LABELS) as PropertyType[];
export const ALL_CATEGORIES = Object.keys(CATEGORY_LABELS) as PropertyCategory[];
export const ALL_STATUSES = Object.keys(STATUS_LABELS) as PropertyStatus[];
export const ALL_AMENITIES = Object.keys(AMENITY_LABELS) as Amenity[];

export function categoryForType(type: PropertyType): PropertyCategory {
  for (const [cat, types] of Object.entries(TYPES_BY_CATEGORY) as [
    PropertyCategory,
    PropertyType[],
  ][]) {
    if (types.includes(type)) return cat;
  }
  return 'residential';
}
