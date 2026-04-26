/**
 * Aplica máscara progressiva de telefone BR (10 ou 11 dígitos sem DDI).
 *  - "11999998888"   → "(11) 99999-8888"
 *  - "1133334444"    → "(11) 3333-4444"
 *  - "1199"          → "(11) 99"
 */
export function maskPhoneBR(input: string): string {
  const digits = input.replace(/\D/g, '').slice(0, 11);
  if (digits.length === 0) return '';
  if (digits.length === 1) return `(${digits}`;
  if (digits.length === 2) return `(${digits}) `;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

/**
 * Converte input mascarado/livre para E.164 BR (+55XXXXXXXXXXX).
 * Retorna null se não tiver 10 ou 11 dígitos após DDI.
 */
export function toE164BR(input: string): string | null {
  const digits = input.replace(/\D/g, '');
  if (digits.length === 10 || digits.length === 11) {
    return `+55${digits}`;
  }
  return null;
}

/**
 * Converte E.164 BR (+55XXXXXXXXXXX) de volta para máscara visível.
 */
export function fromE164BR(value: string | null | undefined): string {
  if (!value) return '';
  const match = value.match(/^\+55(\d{10,11})$/);
  if (!match) return '';
  return maskPhoneBR(match[1]);
}
