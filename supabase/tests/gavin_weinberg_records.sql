DO $$ BEGIN
 IF (SELECT count(*) FROM profiles WHERE slug='gavin-weinberg' AND company='Anthropic' AND status='published' AND motive_evidence='direct' AND headline_counted AND departure_date='2026-09-01' AND departure_date_precision='month' AND photo_url IS NULL) <> 1 THEN RAISE EXCEPTION 'Gavin profile mismatch'; END IF;
 IF (SELECT count(*) FROM profile_sources WHERE profile_id='f0de1209-0002-4000-8000-000000000001') <> 2 OR (SELECT count(*) FROM profile_concern_tags WHERE profile_id='f0de1209-0002-4000-8000-000000000001') <> 2 THEN RAISE EXCEPTION 'Gavin relationships mismatch'; END IF;
END $$;
