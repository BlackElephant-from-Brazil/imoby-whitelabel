-- 20260426000006_init_rls.sql

-- Enable RLS on all tables
ALTER TABLE admin_credentials      ENABLE ROW LEVEL SECURITY;
ALTER TABLE auth_login_attempts    ENABLE ROW LEVEL SECURITY;
ALTER TABLE cities                 ENABLE ROW LEVEL SECURITY;
ALTER TABLE neighborhoods          ENABLE ROW LEVEL SECURITY;
ALTER TABLE properties             ENABLE ROW LEVEL SECURITY;
ALTER TABLE property_images        ENABLE ROW LEVEL SECURITY;
ALTER TABLE property_amenities     ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_settings          ENABLE ROW LEVEL SECURITY;
ALTER TABLE hero_slides            ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_events       ENABLE ROW LEVEL SECURITY;

-- Public SELECT policies
CREATE POLICY "anon_select_published_properties" ON properties
  FOR SELECT TO anon
  USING (published_at IS NOT NULL);

CREATE POLICY "anon_select_published_property_images" ON property_images
  FOR SELECT TO anon
  USING (
    EXISTS (
      SELECT 1 FROM properties p
      WHERE p.id = property_images.property_id
        AND p.published_at IS NOT NULL
    )
  );

CREATE POLICY "anon_select_published_property_amenities" ON property_amenities
  FOR SELECT TO anon
  USING (
    EXISTS (
      SELECT 1 FROM properties p
      WHERE p.id = property_amenities.property_id
        AND p.published_at IS NOT NULL
    )
  );

CREATE POLICY "anon_select_cities" ON cities
  FOR SELECT TO anon USING (true);

CREATE POLICY "anon_select_neighborhoods" ON neighborhoods
  FOR SELECT TO anon USING (true);

CREATE POLICY "anon_select_site_settings" ON site_settings
  FOR SELECT TO anon USING (true);

CREATE POLICY "anon_select_active_hero_slides" ON hero_slides
  FOR SELECT TO anon USING (is_active);

-- Public INSERT policy for analytics
CREATE POLICY "anon_insert_analytics_events" ON analytics_events
  FOR INSERT TO anon
  WITH CHECK (
    char_length(session_id) <= 64 AND
    char_length(path) <= 2048
  );

-- admin_credentials and auth_login_attempts: NO policies (only service_role)
