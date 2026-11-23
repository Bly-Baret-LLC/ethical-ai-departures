-- Owner approved publication November 23, 2026. Publish unknown-date readers first.
-- Clark's account is corroborated by Jim Norton's October 30 Telegraph reporting
-- (syndicated by AOL). Original interview audio was not listened to.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
LOCK TABLE public.profiles, public.profile_sources, public.profile_concern_tags IN SHARE ROW EXCLUSIVE MODE;
DO $$ BEGIN
  IF (SELECT count(*) FROM profiles WHERE slug IN ('jack-clark','sam-mccandlish','tom-brown')
      AND company = 'OpenAI' AND status IN ('archived','draft') AND motive_evidence = 'contextual'
      AND headline_counted = false AND departure_date = '2020-12-15') <> 3 THEN
    RAISE EXCEPTION 'Founder baseline changed or batch already applied; review before proceeding';
  END IF;
  IF EXISTS (SELECT 1 FROM profiles WHERE (slug IN ('ben-mann','benjamin-mann')
      OR lower(name) IN ('ben mann','benjamin mann'))
      AND NOT (id = 'f0de1123-0001-4000-8000-000000000001' AND status = 'archived'
        AND reviewer = 'Founder batch rollback (2026-11-23)')) THEN
    RAISE EXCEPTION 'Mann already exists; review identity across all statuses';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM concern_tags WHERE slug = 'safety-deprioritization') THEN
    RAISE EXCEPTION 'Required concern tag missing';
  END IF;
END $$;

ALTER TABLE profiles ALTER COLUMN departure_date DROP NOT NULL;
ALTER TABLE profiles DROP CONSTRAINT IF EXISTS profiles_departure_date_precision_check;
ALTER TABLE profiles ADD CONSTRAINT profiles_departure_date_precision_check
  CHECK (departure_date_precision IN ('day','month','year','unknown'));
ALTER TABLE profiles DROP CONSTRAINT IF EXISTS profiles_departure_date_known_check;
ALTER TABLE profiles ADD CONSTRAINT profiles_departure_date_known_check
  CHECK ((departure_date IS NULL) = (departure_date_precision = 'unknown'));

INSERT INTO profiles (id,slug,name,photo_url,company,role,departure_date,departure_date_precision,
  departure_date_note,stated_reason,departure_context,status,departure_type,motive_evidence,
  headline_counted,claim_status,last_reviewed_at,reviewer)
VALUES ('f0de1123-0001-4000-8000-000000000001','ben-mann','Ben Mann',NULL,'OpenAI',
  'Software Engineer (GPT-3)',NULL,'unknown',
  'Departure date uncertain. The interviewer places the departure at the end of 2020; The San Francisco Standard reports 2021. We have not resolved the discrepancy.',
  'Mann said he left OpenAI because safety was not the company''s top priority.',
  'Benjamin Mann worked on GPT-3 before helping found Anthropic. In a 2025 interview with Lenny Rachitsky, he connected his departure to wanting safety to guide the organization''s work. The San Francisco Standard independently quoted that explanation in October 2026.',
  'published','resigned','direct',true,'uncontested','2026-11-23','Founder source review for local preview (2026-11-23)')
ON CONFLICT (id) DO UPDATE SET status = EXCLUDED.status, headline_counted = true,
  reviewer = EXCLUDED.reviewer;

UPDATE profiles SET role = 'Policy Director', departure_date = '2020-01-01', departure_date_precision = 'year',
  departure_date_note = 'Business Insider reporting dates Clark''s departure to 2020. The month and day are not established.',
  stated_reason = 'Clark described leaving OpenAI after repeated disagreements over release decisions and safety strategy.',
  departure_context = 'In his Tetragrammaton interview, Clark described choosing to work with colleagues who shared his approach rather than continuing internal arguments. He also stressed that neither side could know for certain that its approach was right.',
  status = 'published', motive_evidence = 'direct', headline_counted = true, claim_status = 'uncontested',
  last_reviewed_at = '2026-11-23', reviewer = 'Founder source review for local preview (2026-11-23)',
  correction_note = concat_ws(' ',nullif(correction_note,''),'November 23, 2026: Reclassified from context-only following review of Clark''s June 2025 interview account.')
WHERE slug = 'jack-clark';

UPDATE profiles SET role = 'Researcher (GPT-3 Lead Author)', departure_date = NULL, departure_date_precision = 'unknown',
  departure_date_note = 'Departure date uncertain. The sources identify Brown as part of Anthropic''s founding group in 2021 but do not establish his individual departure date.',
  stated_reason = 'CNN reported that Brown left OpenAI to help found Anthropic over concerns about whose hands powerful AI would be in.',
  departure_context = 'Brown worked on GPT-3 at OpenAI. CNN''s November 2026 account explicitly connects his departure with concern about the stewardship of transformative AI. This is the reporters'' account, not a resignation statement from Brown.',
  status = 'published', motive_evidence = 'reported', headline_counted = true, claim_status = 'uncontested',
  last_reviewed_at = '2026-11-23', reviewer = 'Founder source review for local preview (2026-11-23)',
  correction_note = concat_ws(' ',nullif(correction_note,''),'November 23, 2026: Added as a reported connection based on CNN''s November 18 account of Brown''s departure.')
WHERE slug = 'tom-brown';

UPDATE profiles SET role = 'Research Team Lead (ML Scaling)', departure_date = NULL, departure_date_precision = 'unknown',
  departure_date_note = 'Departure date uncertain. The sources identify McCandlish as part of Anthropic''s founding group in 2021 but do not establish his individual departure date.',
  stated_reason = 'McCandlish described helping build Anthropic as a duty to improve AI''s trajectory; CNN connected that explanation to his departure from OpenAI.',
  departure_context = 'In a 2024 co-founder discussion, McCandlish said the new company was a way to make AI go better. CNN''s November 2026 profile links that explanation to his decision to leave OpenAI. His account describes the purpose of building a new institution, not an accusation of misconduct at OpenAI.',
  status = 'published', motive_evidence = 'reported', headline_counted = true, claim_status = 'uncontested',
  last_reviewed_at = '2026-11-23', reviewer = 'Founder source review for local preview (2026-11-23)',
  correction_note = concat_ws(' ',nullif(correction_note,''),'November 23, 2026: Reclassified from context-only to reported connection based on CNN''s account of McCandlish''s departure.')
WHERE slug = 'sam-mccandlish';

-- Retain original sources and writings. Do not add interviews as publications.
INSERT INTO profile_sources (profile_id,url,title,platform,source_type,published_date)
SELECT p.id,s.url,s.title,s.platform,s.kind,s.published::date FROM (VALUES
 ('ben-mann','https://sfstandard.com/2026/10/26/anthropic-cofounder-mystery-ben-mann/','Origin of Mann: The mystery of Anthropic’s 8th cofounder','The San Francisco Standard','reporting','2026-10-26'),
 ('ben-mann','https://www.lennysnewsletter.com/p/anthropic-co-founder-benjamin-mann','Interview with Benjamin Mann','Lenny’s Podcast','first_party','2025-07-20'),
 ('jack-clark','https://www.tetragrammaton.com/podcast/jack-clark','Jack Clark — interview with Rick Rubin','Tetragrammaton','first_party','2025-06-04'),
 ('jack-clark','https://podscripts.co/podcasts/tetragrammaton-with-rick-rubin/jack-clark','Jack Clark interview transcript (third-party transcription)','Podscripts','reference','2025-06-04'),
 ('jack-clark','https://www.entrepreneur.com/business-news/jack-clark-anthropic-cofounder-reporter-to-ai-billionaire/485545','Jack Clark: from reporter to Anthropic co-founder','Business Insider via Entrepreneur','reporting',NULL),
 ('jack-clark','https://www.aol.com/articles/british-creative-writing-graduate-now-111048000.html','The British creative writing graduate who’s now worth £12bn','The Telegraph via AOL','reporting','2026-10-30'),
 ('tom-brown','https://ktvz.com/money/cnn-business-consumer/2026/11/18/your-guide-to-the-people-who-matter-at-anthropic-2/','Your guide to the people who matter at Anthropic','CNN via KTVZ','reporting','2026-11-18'),
 ('sam-mccandlish','https://ktvz.com/money/cnn-business-consumer/2026/11/18/your-guide-to-the-people-who-matter-at-anthropic-2/','Your guide to the people who matter at Anthropic','CNN via KTVZ','reporting','2026-11-18'),
 ('sam-mccandlish','https://www.youtube.com/watch?v=om2lIWXLLN4','Building Anthropic: A conversation with our co-founders','Anthropic','first_party','2024-12-20')
) AS s(slug,url,title,platform,kind,published) JOIN profiles p USING (slug)
WHERE NOT EXISTS (SELECT 1 FROM profile_sources old WHERE old.profile_id = p.id AND old.url = s.url);

INSERT INTO profile_sources (profile_id,url,title,platform,source_type)
SELECT id,'https://neurips.cc/media/Press/Dario_Amodei_Press_Statement_OpenAI.pdf',
  'OpenAI author biographies accompanying the GPT-3 paper','OpenAI / NeurIPS','official_document'
FROM profiles p WHERE slug IN ('ben-mann','jack-clark','sam-mccandlish','tom-brown')
AND NOT EXISTS (SELECT 1 FROM profile_sources s WHERE s.profile_id = p.id
  AND s.url = 'https://neurips.cc/media/Press/Dario_Amodei_Press_Statement_OpenAI.pdf');

-- Old contextual tags asserted specific gaps not established by these accounts.
DELETE FROM profile_concern_tags pt USING profiles p, concern_tags t
WHERE pt.profile_id = p.id AND pt.concern_tag_id = t.id
  AND ((p.slug IN ('tom-brown','sam-mccandlish') AND t.slug = 'alignment-research-gaps')
    OR (p.slug = 'jack-clark' AND t.slug = 'inadequate-oversight'));
INSERT INTO profile_concern_tags (profile_id,concern_tag_id)
SELECT p.id,t.id FROM profiles p CROSS JOIN concern_tags t
WHERE p.slug = 'ben-mann' AND t.slug = 'safety-deprioritization'
ON CONFLICT DO NOTHING;
COMMIT;
