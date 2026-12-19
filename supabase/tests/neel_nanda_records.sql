DO $$
DECLARE
  person_id CONSTANT uuid := 'f0de1218-0001-4000-8000-000000000001';
BEGIN
  IF NOT EXISTS (SELECT FROM profiles WHERE id = person_id AND slug = 'neel-nanda'
      AND name = 'Neel Nanda' AND company = 'Google' AND status = 'published'
      AND departure_type = 'resigned' AND departure_date = '2026-12-18'
      AND departure_date_precision = 'day' AND motive_evidence = 'direct'
      AND headline_counted AND claim_status = 'uncontested' AND photo_url IS NULL
      AND departure_context LIKE '%Google declined to comment%') THEN
    RAISE EXCEPTION 'Check Nanda identity, evidence or dates';
  END IF;
  IF (SELECT count(DISTINCT url) FROM profile_sources WHERE profile_id = person_id
      AND published_date = '2026-12-18' AND url IN (
        'https://www.theguardian.com/commentisfree/2026/dec/18/google-deepmind-ai-development',
        'https://www.theguardian.com/technology/2026/dec/18/google-ai-researcher-resigns-slowdown',
        'https://x.com/NeelNanda5/status/2134011578966216936',
        'https://x.com/NeelNanda5/status/2134011913143280099')) <> 4
    OR (SELECT count(*) FROM profile_concern_tags pt JOIN concern_tags t ON t.id = pt.concern_tag_id
      WHERE pt.profile_id = person_id AND t.slug IN ('alignment-research-gaps','competitive-race-dynamics')) <> 2
    OR (SELECT count(*) FROM publications w JOIN profile_sources s USING (profile_id, url, title)
      WHERE w.profile_id = person_id AND w.publication_type = 'essay' AND w.listed_in_publications
      AND w.published_date = '2026-12-18' AND s.source_type = 'first_party'
      AND w.url = 'https://www.theguardian.com/commentisfree/2026/dec/18/google-deepmind-ai-development') <> 1 THEN
    RAISE EXCEPTION 'Check Nanda citations, tags and Guardian essay';
  END IF;
END $$;
