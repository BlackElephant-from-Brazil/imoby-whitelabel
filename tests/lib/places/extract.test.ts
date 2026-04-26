import { describe, expect, it } from 'vitest';
import { extractPlaceDetails } from '@/lib/places/extract';

describe('extractPlaceDetails', () => {
  it('extrai endereço completo do payload Google Places', () => {
    const raw = {
      address_components: [
        { long_name: '1000', short_name: '1000', types: ['street_number'] },
        { long_name: 'Rua Augusta', short_name: 'R. Augusta', types: ['route'] },
        {
          long_name: 'Consolação',
          short_name: 'Consolação',
          types: ['sublocality_level_1', 'sublocality', 'political'],
        },
        { long_name: 'São Paulo', short_name: 'São Paulo', types: ['locality', 'political'] },
        { long_name: 'São Paulo', short_name: 'SP', types: ['administrative_area_level_1'] },
        { long_name: 'Brazil', short_name: 'BR', types: ['country', 'political'] },
        { long_name: '01304-000', short_name: '01304-000', types: ['postal_code'] },
      ],
      formatted_address: 'R. Augusta, 1000 - Consolação, São Paulo - SP, 01304-000, Brasil',
      geometry: { location: { lat: -23.55, lng: -46.66 } },
      place_id: 'ChIJxxxxxxxxxxx',
    };
    const result = extractPlaceDetails(raw);
    expect(result.street).toBe('Rua Augusta');
    expect(result.number).toBe('1000');
    expect(result.neighborhood).toBe('Consolação');
    expect(result.city).toBe('São Paulo');
    expect(result.state).toBe('SP');
    expect(result.country).toBe('BR');
    expect(result.postal_code).toBe('01304-000');
    expect(result.latitude).toBe(-23.55);
    expect(result.longitude).toBe(-46.66);
    expect(result.google_place_id).toBe('ChIJxxxxxxxxxxx');
    expect(result.formatted_address).toContain('R. Augusta');
  });

  it('aceita ausência de bairro (interior comum)', () => {
    const raw = {
      address_components: [
        { long_name: '500', short_name: '500', types: ['street_number'] },
        { long_name: 'Rua Central', short_name: 'R. Central', types: ['route'] },
        { long_name: 'Pequenópolis', short_name: 'Pequenópolis', types: ['locality', 'political'] },
        { long_name: 'Minas Gerais', short_name: 'MG', types: ['administrative_area_level_1'] },
        { long_name: 'Brazil', short_name: 'BR', types: ['country'] },
      ],
      formatted_address: 'R. Central, 500, Pequenópolis - MG, Brasil',
      geometry: { location: { lat: -19.92, lng: -43.94 } },
      place_id: 'ChIJyyyyyyyyy',
    };
    const result = extractPlaceDetails(raw);
    expect(result.neighborhood).toBe(null);
    expect(result.city).toBe('Pequenópolis');
    expect(result.state).toBe('MG');
  });

  it('usa administrative_area_level_2 como fallback de cidade', () => {
    const raw = {
      address_components: [
        {
          long_name: 'Cidade Pequena',
          short_name: 'Cidade Pequena',
          types: ['administrative_area_level_2'],
        },
        { long_name: 'Bahia', short_name: 'BA', types: ['administrative_area_level_1'] },
        { long_name: 'Brazil', short_name: 'BR', types: ['country'] },
      ],
      formatted_address: 'Cidade Pequena - BA',
      geometry: { location: { lat: 0, lng: 0 } },
      place_id: 'X',
    };
    const result = extractPlaceDetails(raw);
    expect(result.city).toBe('Cidade Pequena');
  });
});
