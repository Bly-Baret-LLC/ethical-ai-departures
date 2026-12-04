DO $$ BEGIN
 IF (SELECT count(*) FROM profiles WHERE slug IN ('tim-marple','shaya-zarkesh') AND status='published'
   AND motive_evidence='direct' AND headline_counted AND photo_url IS NULL AND departure_date_precision='year') <> 2 THEN
   RAISE EXCEPTION 'Profile completeness mismatch';
 END IF;
 IF NOT EXISTS(SELECT 1 FROM profiles WHERE slug='tim-marple' AND company='OpenAI' AND departure_date='2024-01-01')
 OR NOT EXISTS(SELECT 1 FROM profiles WHERE slug='shaya-zarkesh' AND company='Anthropic' AND departure_date='2026-01-01') THEN
   RAISE EXCEPTION 'Company/date mismatch';
 END IF;
 IF (SELECT count(*) FROM profile_sources s JOIN profiles p ON p.id=s.profile_id WHERE p.slug IN ('tim-marple','shaya-zarkesh')) <> 4
 OR (SELECT count(*) FROM profile_concern_tags t JOIN profiles p ON p.id=t.profile_id WHERE p.slug IN ('tim-marple','shaya-zarkesh')) <> 4 THEN
   RAISE EXCEPTION 'Sources/tags mismatch';
 END IF;
 IF (SELECT count(*) FROM publications w JOIN profiles p ON p.id=w.profile_id WHERE p.slug IN ('tim-marple','shaya-zarkesh') AND w.listed_in_publications AND w.publication_type='essay') <> 1 THEN
   RAISE EXCEPTION 'Writings mismatch';
 END IF;
END $$;
