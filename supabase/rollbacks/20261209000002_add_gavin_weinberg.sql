BEGIN;
SET LOCAL lock_timeout = '5s';
LOCK TABLE profiles IN SHARE ROW EXCLUSIVE MODE;
DO $$ BEGIN
 IF (SELECT count(*) FROM profiles WHERE id='f0de1209-0002-4000-8000-000000000001' AND status='published' AND updated_at=created_at) <> 1 THEN RAISE EXCEPTION 'Missing or subsequently edited record; manual review required'; END IF;
END $$;
UPDATE profiles SET status='archived',headline_counted=false WHERE id='f0de1209-0002-4000-8000-000000000001';
COMMIT;
