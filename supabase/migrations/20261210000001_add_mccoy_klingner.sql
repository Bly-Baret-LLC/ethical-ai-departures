-- Approved local preparation only. Production publication requires separate approval.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
LOCK TABLE profiles, profile_sources, profile_concern_tags, publications IN SHARE ROW EXCLUSIVE MODE;
DO $$ BEGIN
 IF EXISTS (SELECT 1 FROM profiles WHERE slug IN ('vie-mccoy','jeff-klingner') OR lower(name) IN ('vie mccoy','jeff klingner')) THEN RAISE EXCEPTION 'Candidate already exists; review all statuses'; END IF;
 IF (SELECT count(*) FROM concern_tags WHERE slug IN ('rushed-deployment','concentration-of-power','military-applications','competitive-race-dynamics')) <> 4 THEN RAISE EXCEPTION 'Required concern tags missing'; END IF;
 IF EXISTS (SELECT 1 FROM publications WHERE url IN ('https://whyileftgoogle.ai/','https://vie.wiki/coevolution/rsi-vs-human-enhancement')) THEN RAISE EXCEPTION 'Publication already exists; review author linkage'; END IF;
END $$;
INSERT INTO profiles (id,slug,name,photo_url,company,role,departure_date,departure_date_precision,departure_date_note,stated_reason,departure_context,status,departure_type,motive_evidence,headline_counted,claim_status,last_reviewed_at,reviewer)
VALUES
 ('f0de1210-0001-4000-8000-000000000001','vie-mccoy','Vie McCoy',NULL,'OpenAI','Researcher','2026-01-01','year',
 'McCoy announced the resignation on December 4, 2026. The exact departure date is not established; the announcement date is not treated as the last day of employment.',
 'McCoy said they left OpenAI because they felt their work was no longer helping reduce the risk of permanent human disempowerment from AI.',
 'McCoy left to pursue Coevolution full-time, advocating slower frontier-model progress and research to expand human capabilities alongside AI. In the resignation statement, McCoy described concern about humans losing agency to machines, rather than mass extinction as the default outcome. Interest in the Coevolution Conference also helped motivate the move.',
 'published','resigned','direct',true,'uncontested','2026-12-10','Source review for owner-approved local preview (2026-12-10)'),
 ('f0de1210-0001-4000-8000-000000000002','jeff-klingner','Jeff Klingner',NULL,'Google','Senior Software Engineer, Google Translate','2026-01-01','year',
 'Klingner confirmed his resignation in an essay dated December 2026. The exact departure date is not established by the public essay.',
 'Klingner said he left Google over its changed commitments on AI for weapons and concerns about the pace of AI development.',
 'After 14 years at Google, mostly on Google Translate, Klingner said he had lost confidence in the company''s ability to develop AI responsibly. He cited its removal of a weapons prohibition from its AI principles and the race toward self-improving AI. He said his participation in an internal AI safety community had not produced meaningful change.',
 'published','resigned','direct',true,'uncontested','2026-12-10','Source review for owner-approved local preview (2026-12-10)');
INSERT INTO profile_sources (profile_id,url,title,platform,source_type,published_date) VALUES
 ('f0de1210-0001-4000-8000-000000000001','https://x.com/viemccoy/status/2128999039001915859','Resignation statement: leaving OpenAI to pursue Coevolution','X','first_party','2026-12-04'),
 ('f0de1210-0001-4000-8000-000000000001','https://teapawt.org/viemccoy','Public reproduction of McCoy''s resignation statement','teapawt (X reproduction)','first_party','2026-12-04'),
 ('f0de1210-0001-4000-8000-000000000001','https://vie.wiki/','Vie McCoy — personal site and research background','Vie McCoy','first_party',NULL),
 ('f0de1210-0001-4000-8000-000000000001','https://vie.wiki/coevolution/rsi-vs-human-enhancement','RSI vs. Human Enhancement','Vie McCoy','first_party',NULL),
 ('f0de1210-0001-4000-8000-000000000002','https://whyileftgoogle.ai/','Why I Left Google','Jeff Klingner','first_party',NULL),
 ('f0de1210-0001-4000-8000-000000000002','https://research.google/people/jeffklingner/','Jeff Klingner — research profile','Google Research','first_party',NULL);
INSERT INTO profile_concern_tags (profile_id,concern_tag_id)
 SELECT p.id,t.id FROM profiles p CROSS JOIN concern_tags t WHERE
 (p.slug='vie-mccoy' AND t.slug IN ('rushed-deployment','concentration-of-power')) OR
 (p.slug='jeff-klingner' AND t.slug IN ('military-applications','competitive-race-dynamics'));
INSERT INTO publications (id,profile_id,title,url,publication_type,publisher,published_date,published_date_precision,listed_in_publications,abstract) VALUES
 ('f0de1210-0003-4000-8000-000000000001','f0de1210-0001-4000-8000-000000000001','RSI vs. Human Enhancement','https://vie.wiki/coevolution/rsi-vs-human-enhancement','essay','Vie McCoy',NULL,'day',true,
 'McCoy argues for pacing AI development while advancing human capabilities, so that people retain agency alongside increasingly capable AI. The essay contrasts this approach with an unrestricted race toward self-improving systems.'),
 ('f0de1210-0003-4000-8000-000000000002','f0de1210-0001-4000-8000-000000000002','Why I Left Google','https://whyileftgoogle.ai/','essay','Jeff Klingner','2026-12-01','month',true,
 'Klingner explains his resignation from Google, citing its changed commitments on AI for weapons, the pace of AI development and unsuccessful efforts to encourage greater caution internally.');
COMMIT;
