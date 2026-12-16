BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
LOCK TABLE profiles, profile_sources, profile_concern_tags, publications IN SHARE ROW EXCLUSIVE MODE;

DO $$
DECLARE
  person_id CONSTANT uuid := 'f0de1215-0001-4000-8000-000000000001';
  letter_url CONSTANT text := 'https://www.govinfo.gov/content/pkg/CHRG-115shrg58443/pdf/CHRG-115shrg58443.pdf#page=97';
  coverage_url CONSTANT text := 'https://www.businessinsider.com/google-researcher-resigns-in-protest-over-possible-censored-search-engine-china-2018-9';
BEGIN
  IF EXISTS (SELECT FROM profiles WHERE slug = 'jack-poulson' OR lower(name) LIKE '%poulson%')
     OR EXISTS (SELECT FROM profile_sources WHERE url IN (letter_url, coverage_url))
     OR EXISTS (SELECT FROM publications WHERE url = letter_url) THEN
    RAISE EXCEPTION 'Review existing Poulson record or source before adding';
  END IF;

  INSERT INTO profiles (id, slug, name, photo_url, company, role, departure_date,
    departure_date_precision, stated_reason, departure_context, status, departure_type,
    motive_evidence, headline_counted, claim_status, last_reviewed_at, reviewer)
  VALUES (person_id, 'jack-poulson', 'Jack Poulson', NULL, 'Google',
    'Senior Research Scientist, Research and Machine Intelligence', '2018-08-31', 'day',
    'Poulson said he resigned after Google refused to disclose details of Project Dragonfly, a proposed search engine for China designed to censor results and enable surveillance.',
    'In a letter to the U.S. Senate Commerce Committee, Poulson said the project conflicted with Google’s AI Principles on human rights. He described a prototype that would have allowed a Chinese partner to look up a person’s searches by phone number. Google told Business Insider it does not comment on individual employees.',
    'published', 'resigned', 'direct', true, 'uncontested', '2026-12-15',
    'Source review for owner-approved local preview (2026-12-15)');

  INSERT INTO profile_sources (profile_id, url, title, platform, source_type, published_date) VALUES
    (person_id, letter_url, 'Letter to the Senate Commerce Committee on Project Dragonfly (pp. 91–92)', 'U.S. Senate', 'first_party', '2018-09-24'),
    (person_id, coverage_url, 'Google researcher resigns over plans for a censored search engine in China', 'Business Insider', 'reporting', '2018-09-13');

  INSERT INTO profile_concern_tags (profile_id, concern_tag_id)
    SELECT person_id, id FROM concern_tags WHERE slug IN ('lack-of-transparency', 'inadequate-oversight');
  IF (SELECT count(*) FROM profile_concern_tags WHERE profile_id = person_id) <> 2 THEN
    RAISE EXCEPTION 'Missing Poulson concern tags';
  END IF;

  INSERT INTO publications (id, profile_id, title, url, publication_type, publisher,
    published_date, published_date_precision, listed_in_publications, abstract)
  VALUES ('f0de1215-0002-4000-8000-000000000001', person_id,
    'Letter to the Senate Commerce Committee on Project Dragonfly', letter_url, 'testimony',
    'U.S. Senate', '2018-09-24', 'day', true,
    'Poulson describes how Google’s proposed search engine for China would have restricted search results and linked queries to phone numbers. He calls for greater oversight of technology companies and stronger protections for whistleblowers.');
END $$;
COMMIT;
