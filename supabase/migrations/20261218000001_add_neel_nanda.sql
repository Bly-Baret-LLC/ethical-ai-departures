BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
LOCK TABLE profiles, profile_sources, profile_concern_tags, publications IN SHARE ROW EXCLUSIVE MODE;

DO $$
DECLARE
  person_id CONSTANT uuid := 'f0de1218-0001-4000-8000-000000000001';
  essay_url CONSTANT text := 'https://www.theguardian.com/commentisfree/2026/dec/18/google-deepmind-ai-development';
  essay_title CONSTANT text := 'I’m resigning from Google DeepMind. We must slow AI development – now';
  reporting_url CONSTANT text := 'https://www.theguardian.com/technology/2026/dec/18/google-ai-researcher-resigns-slowdown';
  announcement CONSTANT text := 'https://x.com/NeelNanda5/status/2134011578966216936';
  metr_post CONSTANT text := 'https://x.com/NeelNanda5/status/2134011913143280099';
BEGIN
  IF EXISTS (SELECT FROM profiles WHERE slug = 'neel-nanda' OR name ILIKE '%Neel%Nanda%')
    OR EXISTS (SELECT FROM publications WHERE url = essay_url)
    OR EXISTS (SELECT FROM profile_sources WHERE url IN (essay_url, reporting_url, announcement, metr_post)) THEN
    RAISE EXCEPTION 'Review existing Nanda record or source before adding';
  END IF;

  INSERT INTO profiles (id, slug, name, company, role, photo_url, departure_date,
    departure_date_precision, departure_date_note, departure_type, stated_reason,
    departure_context, status, motive_evidence, headline_counted, claim_status,
    last_reviewed_at, reviewer)
  VALUES (person_id, 'neel-nanda', 'Neel Nanda', 'Google',
    'Mechanistic Interpretability Team Lead, Google DeepMind', NULL, '2026-12-18',
    'day', 'Nanda said he resigned on December 18, 2026.', 'resigned',
    'Nanda said he resigned because AI development was outpacing researchers’ ability to understand how models reason and detect dangerous behavior.',
    'Nanda said competition among AI labs put pressure on researchers to cut corners. He called for a slowdown and said he was joining METR, an independent evaluator, to assess the risks and share the findings with the public. Google declined to comment on his resignation or his assessment of the risks.',
    'published', 'direct', true, 'uncontested', '2026-12-18',
    'Source review: Nanda’s resignation posts, Guardian essay and reporting (2026-12-18)');

  INSERT INTO profile_sources (profile_id, url, title, platform, source_type, published_date) VALUES
    (person_id, essay_url, essay_title, 'The Guardian', 'first_party', '2026-12-18'),
    (person_id, announcement, 'Resignation from Google', 'X', 'first_party', '2026-12-18'),
    (person_id, metr_post, 'Joining METR to assess AI alignment', 'X', 'first_party', '2026-12-18'),
    (person_id, reporting_url, 'Leading Google AI researcher resigns, warning of ‘AI Chernobyl’ and calling for slowdown', 'The Guardian', 'reporting', '2026-12-18');

  INSERT INTO profile_concern_tags (profile_id, concern_tag_id)
    SELECT person_id, id FROM concern_tags WHERE slug IN ('alignment-research-gaps', 'competitive-race-dynamics');
  IF (SELECT count(*) FROM profile_concern_tags WHERE profile_id = person_id) <> 2 THEN
    RAISE EXCEPTION 'Missing Nanda concern tags';
  END IF;

  INSERT INTO publications (id, profile_id, title, url, publisher, publication_type,
    published_date, published_date_precision, listed_in_publications, abstract)
  VALUES ('f0de1218-0002-4000-8000-000000000001', person_id, essay_title, essay_url,
    'The Guardian', 'essay', '2026-12-18', 'day', true,
    'Nanda explains why reading a model’s written reasoning may no longer reveal what it is doing. He argues that slowing AI development would give researchers time to find more reliable ways to detect dangerous behavior.');
END $$;
COMMIT;
