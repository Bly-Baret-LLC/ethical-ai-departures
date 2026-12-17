BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
LOCK TABLE profiles, profile_sources IN SHARE ROW EXCLUSIVE MODE;
CREATE TEMP TABLE sharma_sources ON COMMIT DROP AS
  SELECT * FROM (VALUES
    ('f0de1217-0001-4000-8000-000000000001'::uuid, (SELECT id FROM profiles WHERE slug = 'mrinank-sharma'), 'https://mrinank.substack.com/p/why-i-believe-anthropic-is-not-trustworthy', 'Why I Believe Anthropic Is Not Trustworthy', 'Substack', 'first_party', '2026-12-16'::date),
    ('f0de1217-0001-4000-8000-000000000002'::uuid, (SELECT id FROM profiles WHERE slug = 'mrinank-sharma'), 'https://mrinank.substack.com/p/why-i-left-anthropic', 'Why I Left Anthropic', 'Substack', 'first_party', '2026-02-15'::date),
    ('f0de1217-0001-4000-8000-000000000003'::uuid, (SELECT id FROM profiles WHERE slug = 'mrinank-sharma'), 'https://www.axios.com/2026/12/16/state-lawsuit-openai-anthropic-ai', 'States sue AI companies, seeking halt to new models', 'Axios', 'reporting', '2026-12-16'::date)
  ) AS s(id, profile_id, url, title, platform, source_type, published_date);
DO $$
BEGIN
  IF EXISTS (SELECT FROM profile_sources JOIN sharma_sources USING (url)) THEN
    RAISE EXCEPTION 'Review existing Sharma sources';
  END IF;
  UPDATE profiles SET departure_date = '2026-02-09',
    stated_reason = 'Sharma said he resigned because he could no longer stand behind Anthropic’s decisions. He said the company had not been candid about changes to its safety commitments.',
    departure_context = 'In December, Sharma published excerpts from a sworn statement he gave in November as part of a lawsuit against Anthropic. He said his concern was how the company communicated the changes, even if the changes themselves were justified. Anthropic disputed the lawsuit’s claims, citing its safety testing and independent evaluations.',
    departure_date_note = 'Sharma identified February 9, 2026, as his last day in his resignation letter.',
    last_reviewed_at = '2026-12-17', reviewer = 'Source review: resignation letter and sworn statement excerpts (2026-12-17)'
  WHERE name = 'Mrinank Sharma' AND slug = 'mrinank-sharma'
    AND status = 'published' AND company = 'Anthropic' AND motive_evidence = 'direct'
    AND headline_counted AND departure_type = 'resigned' AND departure_date_precision = 'day'
    AND departure_date = '2026-02-11' AND stated_reason = 'Warned ''the world is in peril.'' Cited a disconnect between Anthropic''s stated safety values and competitive pressures driving actual decisions.'
    AND departure_context IS NULL AND departure_date_note IS NULL AND correction_note IS NULL
    AND last_reviewed_at = '2026-07-22' AND reviewer = 'editorial remediation (brief 2026-07-22)';
  IF NOT FOUND THEN RAISE EXCEPTION 'Unexpected Sharma profile'; END IF;

  -- Only the original seed includes a second copy of the letter as a source.
  IF EXISTS (SELECT FROM profile_sources WHERE id = 'bc25e705-d476-4def-9a44-103c3ee51385') THEN
    UPDATE profile_sources SET published_date = '2026-02-09', platform = 'X', source_type = 'first_party'
    WHERE id = 'bc25e705-d476-4def-9a44-103c3ee51385' AND profile_id = (SELECT id FROM profiles WHERE slug = 'mrinank-sharma') AND url = 'https://x.com/MrinankSharma/status/2020881722003583421'
      AND published_date = '2026-02-11' AND platform = 'Futurism' AND source_type IS NULL;
    IF NOT FOUND THEN RAISE EXCEPTION 'Unexpected Sharma letter date'; END IF;
  END IF;
  INSERT INTO profile_sources (id, profile_id, url, title, platform, source_type, published_date)
    SELECT * FROM sharma_sources;
END $$;
COMMIT;
