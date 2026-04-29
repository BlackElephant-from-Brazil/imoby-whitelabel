import { z } from 'zod';
import {
  ALL_AMENITIES,
  ALL_CATEGORIES,
  ALL_STATUSES,
  ALL_TYPES,
  TYPES_BY_CATEGORY,
} from './constants';
import type { PropertyCategory, PropertyType } from '@/lib/supabase/types';

const optionalString = z
  .string()
  .trim()
  .max(2048)
  .nullable()
  .optional()
  .transform((v) => (v && v.length > 0 ? v : null));

const optionalNumber = z
  .union([z.string(), z.number(), z.null()])
  .optional()
  .transform((v): number | null => {
    if (v === undefined || v === '' || v === null) return null;
    const n = typeof v === 'number' ? v : Number(v);
    return Number.isFinite(n) ? n : null;
  });

const requiredNonNegativeInt = z.union([z.string(), z.number()]).transform((v): number => {
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
});

const booleanFromForm = z
  .union([z.boolean(), z.string()])
  .transform((v) => v === true || v === 'on' || v === 'true' || v === '1');

export const propertyImageSchema = z.object({
  storage_path: z.string().min(1),
  alt_text: z.string().trim().max(200).optional().nullable(),
  is_cover: z.boolean().optional().default(false),
});

export const propertySchema = z
  .object({
    id: z.string().uuid().optional(),

    // Identification
    title: z.string().trim().min(3, 'Título precisa de ao menos 3 caracteres').max(200),
    description: z.string().trim().max(20000).optional().default(''),
    category: z.enum(ALL_CATEGORIES as [PropertyCategory, ...PropertyCategory[]]),
    type: z.enum(ALL_TYPES as [PropertyType, ...PropertyType[]]),
    status: z
      .enum(ALL_STATUSES as [(typeof ALL_STATUSES)[number], ...typeof ALL_STATUSES])
      .default('available'),

    // Commercial
    for_rent: booleanFromForm,
    for_sale: booleanFromForm,
    rent_price: optionalNumber,
    sale_price: optionalNumber,
    condo_fee: optionalNumber,
    iptu: optionalNumber,

    // Characteristics
    area_total: optionalNumber,
    area_useful: optionalNumber,
    bedrooms: requiredNonNegativeInt,
    suites: requiredNonNegativeInt,
    bathrooms: requiredNonNegativeInt,
    parking_spaces: requiredNonNegativeInt,

    // Location
    street: optionalString,
    number: optionalString,
    complement: optionalString,
    postal_code: optionalString,
    latitude: optionalNumber,
    longitude: optionalNumber,
    google_place_id: optionalString,
    formatted_address: optionalString,
    city_name: z.string().trim().default(''),
    state_code: z.string().trim().max(2).default(''),
    country_code: z.string().trim().length(2).default('BR'),
    neighborhood_name: optionalString,

    // Display
    is_featured: booleanFromForm,
    is_main_featured: booleanFromForm,
    publish: booleanFromForm,

    // Amenities
    amenities: z
      .array(z.enum(ALL_AMENITIES as [(typeof ALL_AMENITIES)[number], ...typeof ALL_AMENITIES]))
      .default([]),

    // Images (sorted in array order; flag is_cover at most once)
    images: z.array(propertyImageSchema).default([]),
  })
  .refine((d) => TYPES_BY_CATEGORY[d.category].includes(d.type), {
    message: 'Tipo incompatível com a categoria selecionada',
    path: ['type'],
  })
  .refine((d) => !d.publish || d.for_rent || d.for_sale, {
    message: 'Marque pelo menos uma finalidade (alugar ou comprar)',
    path: ['for_rent'],
  })
  .refine((d) => !d.publish || !d.for_rent || (d.rent_price !== null && d.rent_price > 0), {
    message: 'Preço de aluguel obrigatório quando "Para alugar" está marcado',
    path: ['rent_price'],
  })
  .refine((d) => !d.publish || !d.for_sale || (d.sale_price !== null && d.sale_price > 0), {
    message: 'Preço de venda obrigatório quando "Para vender" está marcado',
    path: ['sale_price'],
  })
  .refine((d) => !d.publish || d.city_name.length > 0, {
    message: 'Cidade obrigatória para publicar',
    path: ['city_name'],
  })
  .refine((d) => !d.publish || d.state_code.length === 2, {
    message: 'UF obrigatória para publicar (ex: SP)',
    path: ['state_code'],
  });

export type PropertyInput = z.infer<typeof propertySchema>;
