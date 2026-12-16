DO $$
DECLARE
  person_id CONSTANT uuid := 'f0de1215-0001-4000-8000-000000000001';
BEGIN
  IF NOT EXISTS (SELECT FROM profiles WHERE id = person_id AND slug = 'jack-poulson'
    AND name = 'Jack Poulson' AND company = 'Google' AND photo_url IS NULL
    AND departure_date = '2018-08-31' AND departure_date_precision = 'day'
    AND status = 'published' AND departure_type = 'resigned' AND motive_evidence = 'direct'
    AND headline_counted AND claim_status = 'uncontested') THEN
    RAISE EXCEPTION 'Poulson profile mismatch';
  END IF;
  IF (SELECT count(*) FROM profile_sources WHERE profile_id = person_id) <> 2
    OR NOT EXISTS (SELECT FROM profile_sources WHERE profile_id = person_id
      AND source_type = 'reporting' AND published_date = '2018-09-13' AND url LIKE 'https://www.businessinsider.com/%')
    OR (SELECT count(*) FROM publications w JOIN profile_sources s USING (profile_id, url)
      WHERE w.profile_id = person_id AND w.listed_in_publications AND w.publication_type = 'testimony'
      AND s.source_type = 'first_party' AND w.published_date = '2018-09-24'
      AND w.published_date = s.published_date AND w.url = 'https://www.govinfo.gov/content/pkg/CHRG-115shrg58443/pdf/CHRG-115shrg58443.pdf#page=97') <> 1
    OR (SELECT count(*) FROM profile_concern_tags t JOIN concern_tags c ON c.id = t.concern_tag_id
      WHERE t.profile_id = person_id AND c.slug IN ('lack-of-transparency', 'inadequate-oversight')) <> 2 THEN
    RAISE EXCEPTION 'Poulson evidence, writing or tags mismatch';
  END IF;
END $$;
