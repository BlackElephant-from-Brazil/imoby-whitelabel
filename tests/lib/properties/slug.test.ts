import { describe, expect, it } from 'vitest';
import { buildPropertySlug } from '@/lib/properties/slug';

describe('buildPropertySlug', () => {
  it('compõe slug com tipo + bairro + cidade + código', () => {
    expect(
      buildPropertySlug({
        typeLabel: 'Apartamento',
        neighborhood: 'Vila Madalena',
        city: 'São Paulo',
        code: 'IMB-0042',
      }),
    ).toBe('apartamento-vila-madalena-sao-paulo-imb-0042');
  });

  it('omite bairro quando não fornecido', () => {
    expect(
      buildPropertySlug({
        typeLabel: 'Casa',
        neighborhood: null,
        city: 'Belo Horizonte',
        code: 'IMB-0001',
      }),
    ).toBe('casa-belo-horizonte-imb-0001');
  });

  it('normaliza acentos e espaços', () => {
    const slug = buildPropertySlug({
      typeLabel: 'Cobertura',
      neighborhood: 'Jardim Botânico',
      city: 'Rio de Janeiro',
      code: 'IMB-0007',
    });
    expect(slug).toBe('cobertura-jardim-botanico-rio-de-janeiro-imb-0007');
  });
});
