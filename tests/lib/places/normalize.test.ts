import { describe, expect, it } from 'vitest';
import { normalizeName, slugify } from '@/lib/places/normalize';

describe('normalizeName', () => {
  it('remove acentos', () => {
    expect(normalizeName('São Paulo')).toBe('sao paulo');
    expect(normalizeName('JOÃO PESSOA')).toBe('joao pessoa');
  });

  it('lowercase + trim + collapse spaces', () => {
    expect(normalizeName('  Vila   Madalena  ')).toBe('vila madalena');
  });

  it('coincide grafias diferentes', () => {
    expect(normalizeName('São Paulo')).toBe(normalizeName('Sao Paulo'));
    expect(normalizeName('São Paulo')).toBe(normalizeName('SÃO  PAULO'));
  });
});

describe('slugify', () => {
  it('gera slug url-safe', () => {
    expect(slugify('São Paulo')).toBe('sao-paulo');
    expect(slugify('Vila Madalena')).toBe('vila-madalena');
    expect(slugify('Apartamento - 2 quartos')).toBe('apartamento-2-quartos');
  });

  it('remove caracteres especiais', () => {
    expect(slugify('Av. Pres. Vargas, 1000')).toBe('av-pres-vargas-1000');
  });

  it('aceita string vazia', () => {
    expect(slugify('')).toBe('');
    expect(slugify('   ')).toBe('');
  });
});
