-- Archive only: preserve sources, writing and any subsequent interactions.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
DO $$
BEGIN
  UPDATE profiles SET status = 'archived', headline_counted = false
  WHERE id = 'f0de1215-0001-4000-8000-000000000001' AND slug = 'jack-poulson' AND status = 'published'
    AND updated_at = created_at AND headline_counted AND motive_evidence = 'direct';
  IF NOT FOUND THEN RAISE EXCEPTION 'Poulson missing or edited; review manually'; END IF;
END $$;
COMMIT;
