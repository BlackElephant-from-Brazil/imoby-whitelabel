-- supabase/seed.sql
-- Initial seed: creates admin credentials (admin / 123123) and site_settings singleton.
-- Apply this manually via Supabase Dashboard SQL Editor or `psql` against your project.

INSERT INTO admin_credentials (id, username, password_hash)
VALUES (1, 'admin', '$2a$12$0Ov/DOjtebOEBrsibyz0ou.6MXrHmRRbp5OppheqCRFpq8YU3.I.6')
ON CONFLICT (id) DO NOTHING;

INSERT INTO site_settings (id) VALUES (1)
ON CONFLICT (id) DO NOTHING;
