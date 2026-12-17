DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM profiles WHERE name = 'Mrinank Sharma' AND slug = 'mrinank-sharma'
    AND status = 'published' AND company = 'Anthropic' AND motive_evidence = 'direct'
    AND headline_counted AND departure_type = 'resigned' AND departure_date_precision = 'day'
    AND departure_date = '2026-02-09' AND stated_reason LIKE '%safety commitments%'
    AND departure_context LIKE '%Anthropic disputed%' AND last_reviewed_at = '2026-12-17')
    OR EXISTS (SELECT FROM profile_sources WHERE id = 'bc25e705-d476-4def-9a44-103c3ee51385'
      AND (published_date, platform, source_type) IS DISTINCT FROM ('2026-02-09'::date, 'X'::text, 'first_party'::text))
    OR NOT EXISTS (SELECT FROM publications WHERE profile_id = (SELECT id FROM profiles WHERE slug = 'mrinank-sharma') AND url = 'https://x.com/MrinankSharma/status/2020881722003583421' AND published_date = '2026-02-09')
    OR (SELECT count(*) FROM profile_sources WHERE profile_id = (SELECT id FROM profiles WHERE slug = 'mrinank-sharma')
        AND source_type = 'first_party' AND url LIKE 'https://mrinank.substack.com/p/%'
        AND published_date IN ('2026-02-15','2026-12-16')) <> 2
    OR NOT EXISTS (SELECT FROM profile_sources WHERE profile_id = (SELECT id FROM profiles WHERE slug = 'mrinank-sharma')
        AND platform = 'Axios' AND published_date = '2026-12-16')
  THEN RAISE EXCEPTION 'Check Sharma date, attribution and source links'; END IF;
END $$;
