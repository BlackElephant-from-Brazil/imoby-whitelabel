const formatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatBRL(value: number | null | undefined): string {
  if (value === null || value === undefined) return '';
  // Intl uses U+00A0 (NBSP) between symbol and number; normalize to regular space.
  return formatter.format(value).replace(/ /g, ' ');
}

export function parseBRL(input: string): number | null {
  if (!input) return null;
  const digits = input.replace(/[^\d,.-]/g, '');
  if (!digits) return null;
  // Brazilian format: dot is thousand separator, comma is decimal
  const normalized = digits.replace(/\./g, '').replace(',', '.');
  const num = Number(normalized);
  return Number.isFinite(num) ? num : null;
}

/**
 * Progressive mask: keeps the cursor at the right while user types.
 * "125000000" -> "R$ 1.250.000,00"
 */
export function maskBRL(input: string): string {
  const digits = input.replace(/\D/g, '');
  if (!digits) return formatBRL(0);
  const cents = Number(digits) / 100;
  return formatBRL(cents);
}
