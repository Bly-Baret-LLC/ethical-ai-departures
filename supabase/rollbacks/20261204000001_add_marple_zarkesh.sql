-- Recoverable rollback: retain evidence, writings and any public interactions.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
LOCK TABLE profiles IN SHARE ROW EXCLUSIVE MODE;
DO $$ BEGIN
 IF (SELECT count(*) FROM profiles WHERE id IN ('f0de1204-0001-4000-8000-000000000001','f0de1204-0001-4000-8000-000000000002')
   AND status='published' AND updated_at=created_at AND reviewer='Source review for approved local preview (2026-12-04)') <> 2 THEN
   RAISE EXCEPTION 'Batch missing or subsequently edited; manual rollback review required';
 END IF;
END $$;
UPDATE profiles SET status='archived',headline_counted=false
WHERE id IN ('f0de1204-0001-4000-8000-000000000001','f0de1204-0001-4000-8000-000000000002');
COMMIT;
