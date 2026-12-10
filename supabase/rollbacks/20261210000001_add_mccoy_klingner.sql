-- Recoverable rollback: archive only this batch, preserving evidence/interactions.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
LOCK TABLE profiles, profile_sources, profile_concern_tags, publications IN SHARE ROW EXCLUSIVE MODE;
DO $$ BEGIN
 IF (SELECT count(*) FROM profiles p WHERE (slug='vie-mccoy' AND md5((to_jsonb(p)-'created_at'-'updated_at')::text)='3f213a8020dde67e33a66897599b35b9') OR (slug='jeff-klingner' AND md5((to_jsonb(p)-'created_at'-'updated_at')::text)='afc2767e9cca80f2fb9378885d8b2cf8')) <> 2 THEN RAISE EXCEPTION 'Record missing or content changed since review; manual rollback required'; END IF;
 IF EXISTS (SELECT 1 FROM publications WHERE profile_id IN ('f0de1210-0001-4000-8000-000000000001','f0de1210-0001-4000-8000-000000000002') AND updated_at<>created_at) THEN RAISE EXCEPTION 'Publication edited; manual rollback review required'; END IF;
END $$;
UPDATE profiles SET status='archived',headline_counted=false WHERE id IN ('f0de1210-0001-4000-8000-000000000001','f0de1210-0001-4000-8000-000000000002');
COMMIT;
