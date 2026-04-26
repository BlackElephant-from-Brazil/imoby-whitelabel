import type { GooglePlacesDetailsRaw, PlaceDetails, PlacesAddressComponent } from './types';

function findComponent(
  components: PlacesAddressComponent[],
  ...types: string[]
): PlacesAddressComponent | undefined {
  for (const t of types) {
    const found = components.find((c) => c.types.includes(t));
    if (found) return found;
  }
  return undefined;
}

/**
 * Convert Google Places "Place Details" payload into our normalized PlaceDetails.
 * Falls back gracefully when fields are missing.
 */
export function extractPlaceDetails(raw: GooglePlacesDetailsRaw): PlaceDetails {
  const components = raw.address_components ?? [];

  const street = findComponent(components, 'route')?.long_name ?? null;
  const number = findComponent(components, 'street_number')?.long_name ?? null;
  const neighborhood =
    findComponent(components, 'sublocality_level_1', 'sublocality', 'neighborhood')?.long_name ??
    null;
  const cityComp = findComponent(components, 'locality', 'administrative_area_level_2');
  const stateComp = findComponent(components, 'administrative_area_level_1');
  const countryComp = findComponent(components, 'country');
  const postalComp = findComponent(components, 'postal_code');

  return {
    street,
    number,
    neighborhood,
    city: cityComp?.long_name ?? '',
    state: stateComp?.short_name ?? '',
    country: countryComp?.short_name ?? 'BR',
    postal_code: postalComp?.long_name ?? null,
    latitude: raw.geometry?.location?.lat ?? null,
    longitude: raw.geometry?.location?.lng ?? null,
    formatted_address: raw.formatted_address ?? null,
    google_place_id: raw.place_id ?? null,
  };
}
