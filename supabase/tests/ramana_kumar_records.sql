DO $$ BEGIN
 IF (SELECT count(*) FROM profiles WHERE slug='ramana-kumar' AND name='Ramana Kumar' AND company='Google' AND status='published' AND motive_evidence='direct' AND headline_counted AND departure_type='resigned' AND departure_date='2023-01-01' AND departure_date_precision='year' AND photo_url IS NULL) <> 1 THEN
  RAISE EXCEPTION 'Profile fields mismatch';
 END IF;
 IF (SELECT count(*) FROM profile_sources WHERE profile_id='f0de1209-0001-4000-8000-000000000001') <> 3
 OR (SELECT count(*) FROM profile_concern_tags WHERE profile_id='f0de1209-0001-4000-8000-000000000001') <> 2
 OR (SELECT count(*) FROM publications WHERE profile_id='f0de1209-0001-4000-8000-000000000001' AND listed_in_publications AND publication_type='preprint' AND published_date='2022-10-04') <> 1 THEN
  RAISE EXCEPTION 'Sources, tags or publication mismatch';
 END IF;
END $$;
