-- Approved for local preview only. No production application without batch approval.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
LOCK TABLE profiles, profile_sources, profile_concern_tags, publications IN SHARE ROW EXCLUSIVE MODE;
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM profiles WHERE slug IN ('tim-marple','shaya-zarkesh')
    OR lower(name) IN ('tim marple','timothy marple','shaya zarkesh')) THEN
    RAISE EXCEPTION 'Candidate already exists; review all statuses before applying';
  END IF;
  IF (SELECT count(*) FROM concern_tags WHERE slug IN ('inadequate-oversight','workforce-displacement','competitive-race-dynamics','safety-deprioritization')) <> 4 THEN
    RAISE EXCEPTION 'Required concern tags missing';
  END IF;
  IF EXISTS (SELECT 1 FROM publications WHERE url = 'https://shayazarkesh.org/essays/the-paradox-of-competitive-altruism') THEN
    RAISE EXCEPTION 'Letter already exists; review authorship';
  END IF;
END $$;
INSERT INTO profiles (id,slug,name,photo_url,company,role,departure_date,departure_date_precision,departure_date_note,
  stated_reason,departure_context,status,departure_type,motive_evidence,headline_counted,claim_status,last_reviewed_at,reviewer)
VALUES
('f0de1204-0001-4000-8000-000000000001','tim-marple','Tim Marple',NULL,'OpenAI','Quantitative Intelligence Program Lead',
 '2024-01-01','year','Marple explicitly dates his OpenAI departure to 2024. The month and day are not established here.',
 'Marple said he quit OpenAI because leadership did not take AI''s effects on jobs, critical thinking, and relationships seriously.',
 'Marple described leading quantitative intelligence programs to identify and address catastrophic AI risks. In a later LinkedIn post, he connected his 2024 resignation to concerns about societal harm and the limits of AI labs'' self-governance. This record covers his OpenAI departure; his reason for leaving Google has not been separately established.',
 'published','resigned','direct',true,'uncontested','2026-12-04','Source review for approved local preview (2026-12-04)'),
('f0de1204-0001-4000-8000-000000000002','shaya-zarkesh','Shaya Zarkesh',NULL,'Anthropic','Research Infrastructure Team Lead',
 '2026-01-01','year','In a letter dated November 26, 2026 and updated December 1, Zarkesh said he had left about three months earlier. The exact departure date is not established.',
 'Zarkesh said he left Anthropic partly because he doubted its net benefit, citing competitive pressure on safety commitments and cooperation between AI labs.',
 'Zarkesh worked on computer-use reinforcement learning before leading an internal research infrastructure team. His letter to former colleagues argues that the drive to keep Anthropic ahead made safety compromises easier to justify. He also credits the company''s safety research and recent decisions to slow development, and calls for closer cooperation with other labs.',
 'published','resigned','direct',true,'uncontested','2026-12-04','Source review for approved local preview (2026-12-04)');

-- LinkedIn publication dates are not inferred from relative display labels.
INSERT INTO profile_sources (profile_id,url,title,platform,source_type,published_date) VALUES
('f0de1204-0001-4000-8000-000000000001','https://www.linkedin.com/posts/timarple_cubit-ai-job-resilience-assessment-maiden-activity-7407873950489374720-AqJw','Why I quit OpenAI: societal AI risks and self-governance','LinkedIn','first_party',NULL),
('f0de1204-0001-4000-8000-000000000001','https://www.linkedin.com/posts/timarple_hey-everyone-long-time-no-postsince-quitting-activity-7387520409140862976-hh7e','Tim Marple on leaving OpenAI and directing Maiden Labs','LinkedIn','first_party',NULL),
('f0de1204-0001-4000-8000-000000000002','https://shayazarkesh.org/essays/the-paradox-of-competitive-altruism','A Letter to My Former Colleagues','Shaya Zarkesh','first_party','2026-11-26'),
('f0de1204-0001-4000-8000-000000000002','https://shayazarkesh.org/about','About Shaya Zarkesh','Shaya Zarkesh','first_party',NULL);
INSERT INTO profile_concern_tags (profile_id,concern_tag_id)
SELECT p.id,t.id FROM profiles p CROSS JOIN concern_tags t
WHERE (p.slug='tim-marple' AND t.slug IN ('inadequate-oversight','workforce-displacement'))
 OR (p.slug='shaya-zarkesh' AND t.slug IN ('competitive-race-dynamics','safety-deprioritization'));
INSERT INTO publications (id,profile_id,title,url,publication_type,publisher,published_date,published_date_precision,last_updated_at,listed_in_publications,abstract)
VALUES ('f0de1204-0003-4000-8000-000000000001','f0de1204-0001-4000-8000-000000000002',
 'A Letter to My Former Colleagues','https://shayazarkesh.org/essays/the-paradox-of-competitive-altruism','essay','Shaya Zarkesh',
 '2026-11-26','day','2026-12-01',true,
 'Zarkesh explains his departure from Anthropic and argues that competitive pressure can weaken safety commitments and trust between AI labs. He calls for closer cooperation while acknowledging Anthropic''s safety work.');
COMMIT;
