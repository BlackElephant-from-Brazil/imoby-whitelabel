export type PlacesAddressComponent = {
  long_name: string;
  short_name: string;
  types: string[];
};

export type GooglePlacesDetailsRaw = {
  address_components?: PlacesAddressComponent[];
  formatted_address?: string;
  geometry?: { location?: { lat: number; lng: number } };
  place_id?: string;
};

/**
 * Normalized place details used by the property form and upsert helpers.
 * Either result of Google Places autocomplete OR manually filled by the admin.
 */
export type PlaceDetails = {
  street: string | null;
  number: string | null;
  neighborhood: string | null;
  city: string;
  state: string; // 2-letter UF (BR)
  country: string; // 2-letter ISO
  postal_code: string | null;
  latitude: number | null;
  longitude: number | null;
  formatted_address: string | null;
  google_place_id: string | null;
};

export type PlacesAutocompleteSuggestion = {
  description: string;
  place_id: string;
};
