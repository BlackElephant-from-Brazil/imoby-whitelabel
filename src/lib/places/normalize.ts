/**
 * Normalize a place/location name for deduplication.
 * NFD decomposes accented characters, then we strip combining marks.
 * Result: lowercase, ASCII, single-spaced, trimmed.
 */
export function normalizeName(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ');
}

/**
 * URL-safe slug from arbitrary text. Uses normalizeName + replaces non-alnum with '-'.
 */
export function slugify(input: string): string {
  const normalized = normalizeName(input);
  if (!normalized) return '';
  return normalized
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
