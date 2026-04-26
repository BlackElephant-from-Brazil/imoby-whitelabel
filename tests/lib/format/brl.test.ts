import { describe, expect, it } from 'vitest';
import { formatBRL, parseBRL, maskBRL } from '@/lib/format/brl';

describe('formatBRL', () => {
  it('formata número como BRL com símbolo', () => {
    expect(formatBRL(1250000)).toBe('R$ 1.250.000,00');
  });

  it('aceita zero', () => {
    expect(formatBRL(0)).toBe('R$ 0,00');
  });

  it('arredonda para 2 casas decimais', () => {
    expect(formatBRL(1234.567)).toBe('R$ 1.234,57');
  });

  it('aceita null e retorna string vazia', () => {
    expect(formatBRL(null)).toBe('');
  });
});

describe('parseBRL', () => {
  it('parseia string formatada de volta para número', () => {
    expect(parseBRL('R$ 1.250.000,00')).toBe(1250000);
  });

  it('parseia sem símbolo', () => {
    expect(parseBRL('1.250,50')).toBe(1250.5);
  });

  it('aceita só números', () => {
    expect(parseBRL('1500')).toBe(1500);
  });

  it('retorna null para string vazia', () => {
    expect(parseBRL('')).toBe(null);
  });

  it('retorna null para texto inválido', () => {
    expect(parseBRL('abc')).toBe(null);
  });
});

describe('maskBRL', () => {
  it('aplica máscara progressiva durante digitação', () => {
    expect(maskBRL('1')).toBe('R$ 0,01');
    expect(maskBRL('100')).toBe('R$ 1,00');
    expect(maskBRL('125000000')).toBe('R$ 1.250.000,00');
  });

  it('extrai apenas dígitos do input misto', () => {
    expect(maskBRL('R$ 1.234,56')).toBe('R$ 1.234,56');
  });

  it('retorna R$ 0,00 quando sem dígitos', () => {
    expect(maskBRL('abc')).toBe('R$ 0,00');
  });
});
