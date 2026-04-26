import { describe, expect, it } from 'vitest';
import { maskPhoneBR, toE164BR, fromE164BR } from '@/lib/format/phone';

describe('maskPhoneBR', () => {
  it('mascara celular com 11 dígitos', () => {
    expect(maskPhoneBR('11999998888')).toBe('(11) 99999-8888');
  });

  it('mascara fixo com 10 dígitos', () => {
    expect(maskPhoneBR('1133334444')).toBe('(11) 3333-4444');
  });

  it('mascara progressivamente durante digitação (parcial)', () => {
    expect(maskPhoneBR('1')).toBe('(1');
    expect(maskPhoneBR('11')).toBe('(11) ');
    expect(maskPhoneBR('1199')).toBe('(11) 99');
    expect(maskPhoneBR('11999')).toBe('(11) 999');
  });

  it('limita a 11 dígitos', () => {
    expect(maskPhoneBR('119999988889999')).toBe('(11) 99999-8888');
  });

  it('ignora não-dígitos', () => {
    expect(maskPhoneBR('+55 (11) 99999-8888')).toBe('(55) 11999-9988');
  });
});

describe('toE164BR', () => {
  it('converte celular mascarado para E.164', () => {
    expect(toE164BR('(11) 99999-8888')).toBe('+5511999998888');
  });

  it('converte fixo mascarado para E.164', () => {
    expect(toE164BR('(11) 3333-4444')).toBe('+551133334444');
  });

  it('aceita string só com dígitos', () => {
    expect(toE164BR('11999998888')).toBe('+5511999998888');
  });

  it('retorna null para input inválido', () => {
    expect(toE164BR('')).toBe(null);
    expect(toE164BR('123')).toBe(null);
  });
});

describe('fromE164BR', () => {
  it('converte E.164 BR de volta para máscara', () => {
    expect(fromE164BR('+5511999998888')).toBe('(11) 99999-8888');
    expect(fromE164BR('+551133334444')).toBe('(11) 3333-4444');
  });

  it('retorna string vazia para entrada inválida', () => {
    expect(fromE164BR('')).toBe('');
    expect(fromE164BR(null)).toBe('');
    expect(fromE164BR('+1234')).toBe('');
  });
});
