-- Owner confirmed that Klingner himself submitted the departure date.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
DO $$ BEGIN
 IF (SELECT count(*) FROM profiles WHERE id='f0de1210-0001-4000-8000-000000000002' AND slug='jeff-klingner' AND departure_date='2026-01-01' AND departure_date_precision='year') <> 1 THEN RAISE EXCEPTION 'Unexpected Klingner date; review before updating'; END IF;
END $$;
UPDATE profiles SET departure_date='2026-12-01',departure_date_precision='day',
 departure_date_note='Klingner provided December 1, 2026 as his departure date in a direct submission to Ethical AI Departures.',
 reviewer='Public source review; departure date supplied by Klingner, confirmed by site editor (2026-12-10)'
WHERE id='f0de1210-0001-4000-8000-000000000002';
COMMIT;
