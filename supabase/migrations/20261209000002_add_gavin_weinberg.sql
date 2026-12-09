BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
LOCK TABLE profiles, profile_sources, profile_concern_tags IN SHARE ROW EXCLUSIVE MODE;
DO $$ BEGIN
 IF EXISTS (SELECT 1 FROM profiles WHERE slug='gavin-weinberg' OR lower(name)='gavin weinberg') THEN RAISE EXCEPTION 'Gavin already exists; review all statuses'; END IF;
 IF (SELECT count(*) FROM concern_tags WHERE slug IN ('inadequate-oversight','competitive-race-dynamics')) <> 2 THEN RAISE EXCEPTION 'Required tags missing'; END IF;
END $$;
INSERT INTO profiles (id,slug,name,photo_url,company,role,departure_date,departure_date_precision,departure_date_note,stated_reason,departure_context,status,departure_type,motive_evidence,headline_counted,claim_status,last_reviewed_at,reviewer)
VALUES ('f0de1209-0002-4000-8000-000000000001','gavin-weinberg','Gavin Weinberg',NULL,'Anthropic','AI Researcher','2026-09-01','month',
 'Weinberg said he left in September 2026. The exact day is not established. He announced his departure in December 2026.',
 'Weinberg said he left Anthropic because he believed addressing AI risks required government oversight beyond what companies could provide themselves.',
 'In his departure statement, Weinberg raised concerns about self-improving AI and decisions made with little external oversight. He described his former colleagues as talented and well-intentioned, but said competitive pressure limited what individual companies could do. He joined Encode AI to work on legislation.',
 'published','resigned','direct',true,'uncontested','2026-12-09','Source review and owner publication approval (2026-12-09)');
INSERT INTO profile_sources (profile_id,url,title,platform,source_type,published_date) VALUES
 ('f0de1209-0002-4000-8000-000000000001','https://x.com/gavinlweinberg/status/2130010968424157291','Departure statement: leaving Anthropic for AI policy work','X','first_party','2026-12-07'),
 ('f0de1209-0002-4000-8000-000000000001','https://www.washingtonpost.com/wp-intelligence/ai-tech-brief/2026/12/08/ai-tech-brief-researchers-quit-slow-ai/','AI & Tech Brief: Researchers quit to slow AI','WP Intelligence','first_party','2026-12-08');
INSERT INTO profile_concern_tags (profile_id,concern_tag_id) SELECT 'f0de1209-0002-4000-8000-000000000001',id FROM concern_tags WHERE slug IN ('inadequate-oversight','competitive-race-dynamics');
COMMIT;
