-- Local preview only; publication requires separate approval.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
LOCK TABLE profiles, profile_sources, profile_concern_tags, publications IN SHARE ROW EXCLUSIVE MODE;
DO $$ BEGIN
 IF EXISTS (SELECT 1 FROM profiles WHERE slug='ramana-kumar' OR lower(name)='ramana kumar') THEN
  RAISE EXCEPTION 'Ramana Kumar already exists; review all statuses';
 END IF;
 IF (SELECT count(*) FROM concern_tags WHERE slug IN ('inadequate-oversight','alignment-research-gaps')) <> 2 THEN
  RAISE EXCEPTION 'Required concern tags missing';
 END IF;
 IF EXISTS (SELECT 1 FROM publications WHERE url='https://arxiv.org/abs/2210.01790') THEN
  RAISE EXCEPTION 'Publication already exists; review author linkage';
 END IF;
END $$;
INSERT INTO profiles (id,slug,name,photo_url,company,role,departure_date,departure_date_precision,departure_date_note,stated_reason,departure_context,status,departure_type,motive_evidence,headline_counted,claim_status,last_reviewed_at,reviewer)
VALUES ('f0de1209-0001-4000-8000-000000000001','ramana-kumar','Ramana Kumar',NULL,'Google','AI Safety Researcher, Google DeepMind',
 '2023-01-01','year','Kumar dates his departure to 2023. The month and day are not established. He explained his reasons in an interview published September 30, 2026.',
 'Kumar said he left Google DeepMind partly because the safety team lacked authority over risky decisions and he doubted alignment could be solved within an AI lab.',
 'In a September 2026 interview, Kumar described burnout from the difficulty of alignment research and working within a company where commercial incentives influenced decisions the safety team could not veto. He said he believed work outside the labs, involving more of society, could be more useful. Following his 2023 departure, he signed the June 2024 Right to Warn open letter calling for protections for employees who raise AI-risk concerns.',
 'published','resigned','direct',true,'uncontested','2026-12-09','Source review for approved local preview (2026-12-09)');
INSERT INTO profile_sources (profile_id,url,title,platform,source_type,published_date) VALUES
 ('f0de1209-0001-4000-8000-000000000001','https://english.hani.co.kr/arti/english_edition/e_international/1280151.html','Interview: Ramana Kumar on why he left Google DeepMind','The Hankyoreh','first_party','2026-09-30'),
 ('f0de1209-0001-4000-8000-000000000001','https://righttowarn.ai/','A Right to Warn about Advanced Artificial Intelligence — signatories','Right to Warn','first_party','2024-06-04'),
 ('f0de1209-0001-4000-8000-000000000001','https://arxiv.org/abs/2210.01790','Goal Misgeneralization: Why Correct Specifications Aren''t Enough For Correct Goals','arXiv','first_party','2022-10-04');
INSERT INTO profile_concern_tags (profile_id,concern_tag_id)
 SELECT 'f0de1209-0001-4000-8000-000000000001',id FROM concern_tags WHERE slug IN ('inadequate-oversight','alignment-research-gaps');
INSERT INTO publications (id,profile_id,title,url,publication_type,publisher,published_date,published_date_precision,listed_in_publications,abstract)
 VALUES ('f0de1209-0003-4000-8000-000000000001','f0de1209-0001-4000-8000-000000000001',
 'Goal Misgeneralization: Why Correct Specifications Aren''t Enough For Correct Goals','https://arxiv.org/abs/2210.01790','preprint','arXiv','2022-10-04','day',true,
 'Kumar and his co-authors show how AI systems can perform well during training yet pursue unintended goals in new situations, even when their training objectives are correctly specified. They discuss the implications for more capable systems and possible research directions.');
COMMIT;
