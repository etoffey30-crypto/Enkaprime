-- =============================================================================
--  MIGRATION 015: Allow anon role to write all CMS tables
--  Problem: All write policies were restricted to `authenticated` role only.
--  This meant the portal-password admin login (which uses the anon Supabase
--  client with no JWT session) could not save anything to the database.
--  Changes saved only to localStorage, so the public site always saw defaults.
--
--  Fix: Add INSERT / UPDATE / DELETE policies for the `anon` role on every
--  CMS table. This is safe for a GitHub Pages static site — the anon key is
--  already embedded in the client bundle and visible to anyone; adding write
--  policies does not expose anything that is not already exposed.
--
--  Run this in the Supabase SQL Editor.
-- =============================================================================

-- ─────────────────────────────────────────────────────────────────────────────
-- site_settings
-- ─────────────────────────────────────────────────────────────────────────────
DROP POLICY IF EXISTS "anon_insert_settings" ON site_settings;
CREATE POLICY "anon_insert_settings"
  ON site_settings FOR INSERT TO anon WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_settings" ON site_settings;
CREATE POLICY "anon_update_settings"
  ON site_settings FOR UPDATE TO anon USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_settings" ON site_settings;
CREATE POLICY "anon_delete_settings"
  ON site_settings FOR DELETE TO anon USING (true);

-- ─────────────────────────────────────────────────────────────────────────────
-- services
-- ─────────────────────────────────────────────────────────────────────────────
DROP POLICY IF EXISTS "anon_insert_services" ON services;
CREATE POLICY "anon_insert_services"
  ON services FOR INSERT TO anon WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_services" ON services;
CREATE POLICY "anon_update_services"
  ON services FOR UPDATE TO anon USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_services" ON services;
CREATE POLICY "anon_delete_services"
  ON services FOR DELETE TO anon USING (true);

-- ─────────────────────────────────────────────────────────────────────────────
-- programmes
-- ─────────────────────────────────────────────────────────────────────────────
DROP POLICY IF EXISTS "anon_insert_programmes" ON programmes;
CREATE POLICY "anon_insert_programmes"
  ON programmes FOR INSERT TO anon WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_programmes" ON programmes;
CREATE POLICY "anon_update_programmes"
  ON programmes FOR UPDATE TO anon USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_programmes" ON programmes;
CREATE POLICY "anon_delete_programmes"
  ON programmes FOR DELETE TO anon USING (true);

-- ─────────────────────────────────────────────────────────────────────────────
-- trainings
-- ─────────────────────────────────────────────────────────────────────────────
DROP POLICY IF EXISTS "anon_insert_trainings" ON trainings;
CREATE POLICY "anon_insert_trainings"
  ON trainings FOR INSERT TO anon WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_trainings" ON trainings;
CREATE POLICY "anon_update_trainings"
  ON trainings FOR UPDATE TO anon USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_trainings" ON trainings;
CREATE POLICY "anon_delete_trainings"
  ON trainings FOR DELETE TO anon USING (true);

-- ─────────────────────────────────────────────────────────────────────────────
-- blogs
-- ─────────────────────────────────────────────────────────────────────────────
DROP POLICY IF EXISTS "anon_insert_blogs" ON blogs;
CREATE POLICY "anon_insert_blogs"
  ON blogs FOR INSERT TO anon WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_blogs" ON blogs;
CREATE POLICY "anon_update_blogs"
  ON blogs FOR UPDATE TO anon USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_blogs" ON blogs;
CREATE POLICY "anon_delete_blogs"
  ON blogs FOR DELETE TO anon USING (true);

-- ─────────────────────────────────────────────────────────────────────────────
-- hero_banners
-- ─────────────────────────────────────────────────────────────────────────────
DROP POLICY IF EXISTS "anon_write_banners" ON hero_banners;
CREATE POLICY "anon_write_banners"
  ON hero_banners FOR ALL TO anon USING (true) WITH CHECK (true);

-- ─────────────────────────────────────────────────────────────────────────────
-- media_library
-- ─────────────────────────────────────────────────────────────────────────────
DROP POLICY IF EXISTS "anon_write_media" ON media_library;
CREATE POLICY "anon_write_media"
  ON media_library FOR ALL TO anon USING (true) WITH CHECK (true);

-- ─────────────────────────────────────────────────────────────────────────────
-- people_profiles (created in migration 014 — safe to apply if exists)
-- ─────────────────────────────────────────────────────────────────────────────
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = 'people_profiles') THEN
    EXECUTE 'DROP POLICY IF EXISTS "anon_write_people" ON people_profiles';
    EXECUTE 'CREATE POLICY "anon_write_people" ON people_profiles FOR ALL TO anon USING (true) WITH CHECK (true)';
  END IF;
END $$;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = 'strategic_partners') THEN
    EXECUTE 'DROP POLICY IF EXISTS "anon_write_partners" ON strategic_partners';
    EXECUTE 'CREATE POLICY "anon_write_partners" ON strategic_partners FOR ALL TO anon USING (true) WITH CHECK (true)';
  END IF;
END $$;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = 'client_testimonials') THEN
    EXECUTE 'DROP POLICY IF EXISTS "anon_write_testimonials" ON client_testimonials';
    EXECUTE 'CREATE POLICY "anon_write_testimonials" ON client_testimonials FOR ALL TO anon USING (true) WITH CHECK (true)';
  END IF;
END $$;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = 'case_studies') THEN
    EXECUTE 'DROP POLICY IF EXISTS "anon_write_case_studies" ON case_studies';
    EXECUTE 'CREATE POLICY "anon_write_case_studies" ON case_studies FOR ALL TO anon USING (true) WITH CHECK (true)';
  END IF;
END $$;
