-- Recoverable rollback: archive this record, retaining evidence and interactions.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
LOCK TABLE profiles IN SHARE ROW EXCLUSIVE MODE;
DO $$ BEGIN
 IF (SELECT count(*) FROM profiles WHERE id='f0de1209-0001-4000-8000-000000000001' AND slug='ramana-kumar' AND status='published' AND updated_at=created_at AND reviewer='Source review for approved local preview (2026-12-09)') <> 1 THEN
  RAISE EXCEPTION 'Record missing or subsequently edited; manual rollback review required';
 END IF;
END $$;
UPDATE profiles SET status='archived',headline_counted=false WHERE id='f0de1209-0001-4000-8000-000000000001';
COMMIT;
