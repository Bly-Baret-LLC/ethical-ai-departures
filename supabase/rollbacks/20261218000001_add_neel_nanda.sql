-- Archive rather than cascade through citations, publications or user interactions.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
DO $$
BEGIN
  UPDATE profiles SET status = 'archived', headline_counted = false
  WHERE id = 'f0de1218-0001-4000-8000-000000000001' AND slug = 'neel-nanda'
    AND status = 'published' AND headline_counted AND motive_evidence = 'direct'
    AND updated_at = created_at;
  IF NOT FOUND THEN RAISE EXCEPTION 'Nanda missing or edited; review manually'; END IF;
  UPDATE publications SET listed_in_publications = false
  WHERE id = 'f0de1218-0002-4000-8000-000000000001'
    AND profile_id = 'f0de1218-0001-4000-8000-000000000001'
    AND listed_in_publications AND updated_at = created_at;
  IF NOT FOUND THEN RAISE EXCEPTION 'Nanda essay missing or edited; review manually'; END IF;
END $$;
COMMIT;
