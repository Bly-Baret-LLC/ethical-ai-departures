-- Scoped data rollback. Keep backward-compatible unknown-date schema/readers.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
LOCK TABLE profiles,profile_sources,profile_concern_tags IN SHARE ROW EXCLUSIVE MODE;
DO $$ BEGIN
  IF (SELECT count(*) FROM profiles p WHERE slug IN ('ben-mann','jack-clark','sam-mccandlish','tom-brown')
    AND reviewer = 'Founder source review for local preview (2026-11-23)'
    AND status = 'published' AND headline_counted
    AND EXISTS (SELECT 1 FROM profile_sources s WHERE s.profile_id = p.id
      AND s.url = 'https://neurips.cc/media/Press/Dario_Amodei_Press_Statement_OpenAI.pdf'
      AND s.created_at = p.updated_at)) <> 4 THEN
    RAISE EXCEPTION 'Batch missing or profiles changed since application; manual rollback review required';
  END IF;
END $$;
-- Only rows inserted in the same transaction as this batch; preserve older evidence.
DELETE FROM profile_sources s USING profiles p WHERE s.profile_id = p.id
 AND p.slug IN ('ben-mann','jack-clark','sam-mccandlish','tom-brown') AND s.created_at = p.updated_at;
UPDATE profiles SET status = 'archived',headline_counted = false,
 reviewer = 'Founder batch rollback (2026-11-23)' WHERE slug = 'ben-mann';
UPDATE profiles SET role = v.role,departure_date = '2020-12-15',departure_date_precision = 'day',
 departure_date_note = NULL,stated_reason = v.reason,departure_context = NULL,
 status = v.status,motive_evidence = 'contextual',headline_counted = false,
 claim_status = v.claim_status,last_reviewed_at = v.reviewed::date,reviewer = v.reviewer,correction_note = v.correction
FROM (VALUES
 ('jack-clark','Head of Policy','Left to co-found Anthropic, where he leads policy work.','archived',NULL,'2026-07-22','editorial remediation (brief 2026-07-22)',NULL),
 ('sam-mccandlish','Research Scientist','Left to co-found Anthropic. Became Chief Architect focused on safe scaling.','archived',NULL,'2026-07-22','editorial remediation (brief 2026-07-22)',NULL),
 ('tom-brown','Research Scientist (GPT-3 Lead Author)','Left to co-found Anthropic.','draft','pending','2026-09-10','editorial context audit (2026-09-10)','Moved to draft on 2026-09-10 pending manual verification of the primary interview passage connecting the departure to safety and long-term risk.')
) v(slug,role,reason,status,claim_status,reviewed,reviewer,correction) WHERE profiles.slug = v.slug;
INSERT INTO profile_concern_tags(profile_id,concern_tag_id)
SELECT p.id,t.id FROM profiles p CROSS JOIN concern_tags t
WHERE (p.slug IN ('tom-brown','sam-mccandlish') AND t.slug = 'alignment-research-gaps')
 OR (p.slug = 'jack-clark' AND t.slug = 'inadequate-oversight') ON CONFLICT DO NOTHING;
COMMIT;
