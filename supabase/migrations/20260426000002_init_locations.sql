-- 20260426000002_init_locations.sql

CREATE TABLE cities (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name         text NOT NULL,
  state_code   text NOT NULL,
  country_code text NOT NULL DEFAULT 'BR',
  slug         text NOT NULL,
  normalized   text NOT NULL,
  created_at   timestamptz NOT NULL DEFAULT now(),
  UNIQUE (country_code, state_code, normalized)
);
CREATE INDEX cities_slug_idx ON cities (slug);

CREATE TABLE neighborhoods (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  city_id    uuid NOT NULL REFERENCES cities(id) ON DELETE RESTRICT,
  name       text NOT NULL,
  slug       text NOT NULL,
  normalized text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (city_id, normalized)
);
CREATE INDEX neighborhoods_city_idx ON neighborhoods (city_id);
CREATE INDEX neighborhoods_slug_idx ON neighborhoods (slug);
