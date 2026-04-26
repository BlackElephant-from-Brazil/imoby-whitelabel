-- 20260426000001_init_enums_and_admin.sql

CREATE TYPE property_category AS ENUM ('residential', 'commercial', 'mixed');

CREATE TYPE property_type AS ENUM (
  'apartment', 'penthouse', 'house', 'townhouse', 'studio',
  'commercial_room', 'store', 'warehouse',
  'land', 'farm'
);

CREATE TYPE property_status AS ENUM (
  'available', 'reserved', 'rented', 'sold', 'inactive'
);

CREATE TYPE amenity AS ENUM (
  'pool', 'barbecue', 'gym', 'concierge_24h', 'elevator',
  'party_room', 'playground', 'furnished', 'pet_friendly', 'air_conditioning'
);

CREATE TYPE analytics_event_type AS ENUM (
  'page_view', 'property_view', 'contact_click', 'search_submit'
);

CREATE TABLE admin_credentials (
  id            int PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  username      text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE auth_login_attempts (
  id           bigserial PRIMARY KEY,
  ip           text NOT NULL,
  attempted_at timestamptz NOT NULL DEFAULT now(),
  succeeded    boolean NOT NULL
);

CREATE INDEX auth_login_attempts_ip_time_idx
  ON auth_login_attempts (ip, attempted_at DESC);
