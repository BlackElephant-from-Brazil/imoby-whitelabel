import { slugify } from '@/lib/places/normalize';

type Input = {
  typeLabel: string;
  neighborhood: string | null;
  city: string;
  code: string;
};

/**
 * Build the canonical SEO slug for a property.
 * Generated once on insert; immutable afterwards (URLs persist when admin renames).
 */
export function buildPropertySlug({ typeLabel, neighborhood, city, code }: Input): string {
  const parts = [typeLabel, neighborhood ?? '', city, code]
    .map((p) => slugify(p))
    .filter((p) => p.length > 0);
  return parts.join('-');
}
