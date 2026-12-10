DO $$ BEGIN
 IF NOT EXISTS (SELECT 1 FROM profiles WHERE slug='jeff-klingner' AND departure_date='2026-12-01' AND departure_date_precision='day' AND departure_date_note LIKE '%direct submission%') THEN RAISE EXCEPTION 'Confirmed date missing'; END IF;
 IF NOT EXISTS (SELECT 1 FROM publications WHERE profile_id='f0de1210-0001-4000-8000-000000000002' AND published_date_precision='month') THEN RAISE EXCEPTION 'Essay date precision changed'; END IF;
END $$;
