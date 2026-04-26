-- 20260426000003_init_properties.sql

CREATE SEQUENCE property_code_seq START 1;

CREATE TABLE properties (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code              text NOT NULL UNIQUE,
  slug              text NOT NULL UNIQUE,
  title             text NOT NULL,
  description       text NOT NULL DEFAULT '',
  category          property_category NOT NULL,
  type              property_type NOT NULL,
  status            property_status NOT NULL DEFAULT 'available',

  for_rent          boolean NOT NULL DEFAULT false,
  for_sale          boolean NOT NULL DEFAULT false,
  rent_price        numeric(12,2),
  sale_price        numeric(12,2),
  condo_fee         numeric(12,2),
  iptu              numeric(12,2),

  area_total        numeric(10,2),
  area_useful       numeric(10,2),
  bedrooms          smallint NOT NULL DEFAULT 0,
  suites            smallint NOT NULL DEFAULT 0,
  bathrooms         smallint NOT NULL DEFAULT 0,
  parking_spaces    smallint NOT NULL DEFAULT 0,

  street            text,
  number            text,
  complement        text,
  neighborhood_id   uuid REFERENCES neighborhoods(id) ON DELETE RESTRICT,
  postal_code       text,
  latitude          numeric(10,7),
  longitude         numeric(10,7),
  google_place_id   text,
  formatted_address text,

  is_featured       boolean NOT NULL DEFAULT false,
  is_main_featured  boolean NOT NULL DEFAULT false,
  published_at      timestamptz,

  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT type_matches_category CHECK (
    (category = 'residential' AND type IN ('apartment','penthouse','house','townhouse','studio')) OR
    (category = 'commercial'  AND type IN ('commercial_room','store','warehouse')) OR
    (category = 'mixed'       AND type IN ('land','farm'))
  ),
  CONSTRAINT has_purpose CHECK (for_rent OR for_sale),
  CONSTRAINT rent_price_when_for_rent CHECK (NOT for_rent OR rent_price IS NOT NULL),
  CONSTRAINT sale_price_when_for_sale CHECK (NOT for_sale OR sale_price IS NOT NULL)
);

CREATE UNIQUE INDEX only_one_main_featured
  ON properties ((true)) WHERE is_main_featured;

CREATE INDEX properties_published_idx ON properties (published_at) WHERE published_at IS NOT NULL;
CREATE INDEX properties_neighborhood_idx ON properties (neighborhood_id);
CREATE INDEX properties_for_rent_idx ON properties (for_rent) WHERE for_rent;
CREATE INDEX properties_for_sale_idx ON properties (for_sale) WHERE for_sale;
CREATE INDEX properties_featured_idx ON properties (is_featured) WHERE is_featured;
CREATE INDEX properties_rent_price_idx ON properties (rent_price)
  WHERE for_rent AND published_at IS NOT NULL;
CREATE INDEX properties_sale_price_idx ON properties (sale_price)
  WHERE for_sale AND published_at IS NOT NULL;

-- Trigger para code automático
CREATE OR REPLACE FUNCTION set_property_code() RETURNS TRIGGER AS $$
BEGIN
  IF NEW.code IS NULL OR NEW.code = '' THEN
    NEW.code := 'IMB-' || lpad(nextval('property_code_seq')::text, 4, '0');
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER properties_set_code BEFORE INSERT ON properties
  FOR EACH ROW EXECUTE FUNCTION set_property_code();

-- Trigger para updated_at
CREATE OR REPLACE FUNCTION set_updated_at() RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER properties_set_updated_at BEFORE UPDATE ON properties
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Tabelas relacionadas
CREATE TABLE property_images (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id  uuid NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  storage_path text NOT NULL,
  alt_text     text,
  sort_order   smallint NOT NULL DEFAULT 0,
  is_cover     boolean NOT NULL DEFAULT false,
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX one_cover_per_property
  ON property_images (property_id) WHERE is_cover;
CREATE INDEX property_images_property_idx ON property_images (property_id, sort_order);

CREATE TABLE property_amenities (
  property_id uuid NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  amenity     amenity NOT NULL,
  PRIMARY KEY (property_id, amenity)
);
