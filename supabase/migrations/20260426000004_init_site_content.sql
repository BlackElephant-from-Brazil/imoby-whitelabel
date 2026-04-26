-- 20260426000004_init_site_content.sql

CREATE TABLE site_settings (
  id                int PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  hero_title        text NOT NULL DEFAULT '',
  hero_subtitle     text NOT NULL DEFAULT '',
  about_title       text NOT NULL DEFAULT '',
  about_body        text NOT NULL DEFAULT '',
  about_image_path  text,
  company_name      text NOT NULL DEFAULT '',
  company_phone     text,
  company_whatsapp  text,
  company_email     text,
  company_address   text,
  company_cnpj      text,
  company_creci     text,
  company_logo_path text,
  social_instagram  text,
  social_facebook   text,
  social_youtube    text,
  social_linkedin   text,
  social_tiktok     text,
  social_x          text,
  meta_title        text NOT NULL DEFAULT '',
  meta_description  text NOT NULL DEFAULT '',
  favicon_path      text,
  updated_at        timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER site_settings_set_updated_at BEFORE UPDATE ON site_settings
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE hero_slides (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  image_path text NOT NULL,
  alt_text   text,
  sort_order smallint NOT NULL DEFAULT 0,
  is_active  boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX hero_slides_active_idx ON hero_slides (is_active, sort_order);
