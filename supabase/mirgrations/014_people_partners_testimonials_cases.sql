-- =============================================================================
--  MIGRATION 014 — People, Partners, Testimonials, Case Studies
--  Run in Supabase SQL Editor.
--  Safe to re-run: uses IF NOT EXISTS / ON CONFLICT DO NOTHING.
-- =============================================================================

-- ─────────────────────────────────────────────────────────────────────────────
-- 1. PEOPLE PROFILES
--    person_type: founder | director | consultant_local | consultant_international
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS people_profiles (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  person_type    text NOT NULL DEFAULT 'director'
                   CHECK (person_type IN ('founder','director','consultant_local','consultant_international')),
  name           text NOT NULL,
  designation    text NOT NULL DEFAULT '',
  bio            text NOT NULL DEFAULT '',
  qualifications text NOT NULL DEFAULT '',
  linkedin_url   text NOT NULL DEFAULT '',
  photo_url      text NOT NULL DEFAULT '',
  photo_alt      text NOT NULL DEFAULT '',
  sort_order     integer NOT NULL DEFAULT 0,
  is_active      boolean NOT NULL DEFAULT true,
  created_at     timestamptz DEFAULT now(),
  updated_at     timestamptz DEFAULT now()
);

ALTER TABLE people_profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_read_active_people" ON people_profiles;
CREATE POLICY "anon_read_active_people"
  ON people_profiles FOR SELECT TO anon USING (is_active = true);

DROP POLICY IF EXISTS "auth_all_people" ON people_profiles;
CREATE POLICY "auth_all_people"
  ON people_profiles FOR ALL TO authenticated USING (true) WITH CHECK (true);


-- ─────────────────────────────────────────────────────────────────────────────
-- 2. STRATEGIC PARTNERS
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS strategic_partners (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name        text NOT NULL,
  description text NOT NULL DEFAULT '',
  logo_url    text NOT NULL DEFAULT '',
  logo_alt    text NOT NULL DEFAULT '',
  website_url text NOT NULL DEFAULT '',
  sort_order  integer NOT NULL DEFAULT 0,
  is_active   boolean NOT NULL DEFAULT true,
  created_at  timestamptz DEFAULT now(),
  updated_at  timestamptz DEFAULT now()
);

ALTER TABLE strategic_partners ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_read_active_partners" ON strategic_partners;
CREATE POLICY "anon_read_active_partners"
  ON strategic_partners FOR SELECT TO anon USING (is_active = true);

DROP POLICY IF EXISTS "auth_all_partners" ON strategic_partners;
CREATE POLICY "auth_all_partners"
  ON strategic_partners FOR ALL TO authenticated USING (true) WITH CHECK (true);


-- ─────────────────────────────────────────────────────────────────────────────
-- 3. CLIENT TESTIMONIALS
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS client_testimonials (
  id                   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_name          text NOT NULL,
  client_title         text NOT NULL DEFAULT '',
  client_organisation  text NOT NULL DEFAULT '',
  client_logo_url      text NOT NULL DEFAULT '',
  client_logo_alt      text NOT NULL DEFAULT '',
  testimonial_text     text NOT NULL DEFAULT '',
  rating               integer NOT NULL DEFAULT 5 CHECK (rating >= 1 AND rating <= 5),
  sort_order           integer NOT NULL DEFAULT 0,
  is_active            boolean NOT NULL DEFAULT true,
  created_at           timestamptz DEFAULT now(),
  updated_at           timestamptz DEFAULT now()
);

ALTER TABLE client_testimonials ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_read_active_testimonials" ON client_testimonials;
CREATE POLICY "anon_read_active_testimonials"
  ON client_testimonials FOR SELECT TO anon USING (is_active = true);

DROP POLICY IF EXISTS "auth_all_testimonials" ON client_testimonials;
CREATE POLICY "auth_all_testimonials"
  ON client_testimonials FOR ALL TO authenticated USING (true) WITH CHECK (true);


-- ─────────────────────────────────────────────────────────────────────────────
-- 4. CASE STUDIES
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS case_studies (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title        text NOT NULL,
  client_name  text NOT NULL DEFAULT '',
  sector       text NOT NULL DEFAULT '',
  challenge    text NOT NULL DEFAULT '',
  approach     text NOT NULL DEFAULT '',
  outcome      text NOT NULL DEFAULT '',
  image_url    text NOT NULL DEFAULT '',
  image_alt    text NOT NULL DEFAULT '',
  slug         text UNIQUE NOT NULL DEFAULT '',
  sort_order   integer NOT NULL DEFAULT 0,
  is_active    boolean NOT NULL DEFAULT true,
  created_at   timestamptz DEFAULT now(),
  updated_at   timestamptz DEFAULT now()
);

ALTER TABLE case_studies ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_read_active_cases" ON case_studies;
CREATE POLICY "anon_read_active_cases"
  ON case_studies FOR SELECT TO anon USING (is_active = true);

DROP POLICY IF EXISTS "auth_all_cases" ON case_studies;
CREATE POLICY "auth_all_cases"
  ON case_studies FOR ALL TO authenticated USING (true) WITH CHECK (true);


-- ─────────────────────────────────────────────────────────────────────────────
-- 5. Seed the section visibility flags into site_settings (all OFF by default)
-- ─────────────────────────────────────────────────────────────────────────────
INSERT INTO site_settings (key, value) VALUES
  ('section_founder_active',      'false'),
  ('section_board_active',        'false'),
  ('section_consultants_active',  'false'),
  ('section_partners_active',     'false'),
  ('section_clients_active',      'false'),
  ('section_case_studies_active', 'false')
ON CONFLICT (key) DO NOTHING;

-- =============================================================================
-- DONE
-- New tables: people_profiles, strategic_partners, client_testimonials, case_studies
-- All sections default to hidden (false) — enable each one in the Admin dashboard.
-- =============================================================================
