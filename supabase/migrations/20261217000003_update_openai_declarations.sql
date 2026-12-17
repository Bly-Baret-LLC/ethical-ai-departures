BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
LOCK TABLE profiles, publications, profile_sources IN SHARE ROW EXCLUSIVE MODE;
DO $$
DECLARE
  target_id uuid;
BEGIN
  UPDATE profiles SET
    departure_date = '2024-07-01',
    departure_date_precision = 'month',
    departure_date_note = 'Earlier reports differed on the timing. In a sworn statement, Wu said his employment at OpenAI ended in July 2024.',
    departure_context = 'Wu distinguished his decision to leave OpenAI from the breakup of its Superalignment team. He joined Anthropic in December 2024 and left in May 2026 to work on slowing AI development and strengthening oversight.',
    correction_note = 'Promoted from Context only to Reported connection on 2026-09-10 based on person-specific reporting by The Information. October 8, 2026: added a first-person account, changed the evidence classification to Direct, and revised the concern tags. Reduced the departure date to year precision; the previous exact date is not treated as verified. December 17, 2026: Wu’s sworn statement clarified the month he left OpenAI.',
    last_reviewed_at = '2026-12-17',
    reviewer = 'Source review: Exhibit 16 (2026-12-17)'
  WHERE slug = 'jeffrey-wu' AND name = 'Jeffrey Wu' AND status = 'published' AND company = 'OpenAI'
    AND departure_type = 'resigned' AND motive_evidence = 'direct'
    AND headline_counted = true AND claim_status = 'uncontested'
    AND effective_departure_date IS NULL
    AND departure_date = '2024-01-01'
    AND departure_date_precision = 'year'
    AND departure_date_note = 'Only the departure year is shown because the sources do not agree on a more precise date.'
    AND departure_context = 'He later left Anthropic to work on slowing AI development and strengthening oversight. He distinguishes his OpenAI departure from its team dissolution.'
    AND correction_note = 'Promoted from Context only to Reported connection on 2026-09-10 based on person-specific reporting by The Information. October 8, 2026: added a first-person account, changed the evidence classification to Direct, and revised the concern tags. Reduced the departure date to year precision; the previous exact date is not treated as verified.'
    AND last_reviewed_at = '2026-10-08'
    AND reviewer = 'editorial review (2026-10-08)'
  RETURNING id INTO STRICT target_id;

  IF EXISTS (SELECT FROM profile_sources WHERE profile_id = target_id
    AND url = 'https://drive.google.com/file/d/1HkdC5cgxtGtza5qKjw5lLr796LTGMNni/view') THEN
    RAISE EXCEPTION 'Duplicate jeffrey-wu source: U.S. District Court for the District of Rhode Island';
  END IF;
  INSERT INTO profile_sources (id, profile_id, url, title, platform, source_type, published_date)
  VALUES ('f0de1217-0003-4000-8000-000000000001', target_id,
    'https://drive.google.com/file/d/1HkdC5cgxtGtza5qKjw5lLr796LTGMNni/view', 'Sworn declaration of Jeffrey Kevin Wu (Exhibit 16, ¶ 6)',
    'U.S. District Court for the District of Rhode Island', 'first_party', '2026-12-16');

  UPDATE profiles SET
    stated_reason = 'Kokotajlo said he resigned because he had lost confidence that OpenAI would act responsibly and wanted to speak more freely about the direction of the AI industry.',
    departure_context = 'Kokotajlo said OpenAI’s exit paperwork put his vested equity at risk if he refused to sign a non-disparagement agreement. He declined to sign and later confirmed that he kept the equity after OpenAI changed its policy.',
    correction_note = 'We previously reported that Kokotajlo forfeited about $1.7 million in vested equity. He kept it.',
    last_reviewed_at = '2026-12-17',
    reviewer = 'Source review: Exhibit 3 and 80,000 Hours interview (2026-12-17)'
  WHERE slug = 'daniel-kokotajlo' AND name = 'Daniel Kokotajlo' AND status = 'published' AND company = 'OpenAI'
    AND departure_type = 'resigned' AND motive_evidence = 'direct'
    AND headline_counted = true AND claim_status = 'uncontested'
    AND effective_departure_date IS NULL
    AND stated_reason = 'Lost confidence in OpenAI leadership''s ability to handle AGI responsibly. Forfeited approximately $1.7M in vested equity by refusing to sign a non-disparagement agreement.'
    AND departure_context IS NULL
    AND correction_note IS NULL
    AND last_reviewed_at = '2026-07-22'
    AND reviewer = 'editorial remediation (brief 2026-07-22)'
  RETURNING id INTO STRICT target_id;

  UPDATE publications SET abstract = 'In this 2021 essay, Kokotajlo imagines how AI might develop through 2026. His scenario follows advances in language models, the automation of knowledge work and competition among AI labs.'
  WHERE profile_id = target_id AND url = 'https://www.lesswrong.com/posts/6Xgy6CAf2jqHhynHL/what-2026-looks-like'
    AND abstract = 'Written in 2021 as a speculative exercise on the forecasting-oriented platform LessWrong, this essay sketches a year-by-year future history from 2022 through 2026 predicting that AI capabilities would advance far more rapidly than mainstream expectations suggested. Kokotajlo forecast that language models would become significantly more capable each year, that AI would begin automating substantial portions of knowledge work, and that the geopolitical implications of these advances would become increasingly acute. What makes this piece remarkable in retrospect is how many of its predictions proved directionally accurate: the essay anticipated the emergence of highly capable chatbots, the acceleration of AI investment, growing public awareness of AI risks, and intensifying competition between major AI laboratories. The piece exemplifies a tradition of quantitative forecasting in the AI safety community that emphasizes making specific, falsifiable predictions rather than offering vague hand-wringing about the future. Kokotajlo''s track record as a forecaster contributed to his credibility when he later raised concerns about safety practices at OpenAI and ultimately resigned, forfeiting significant equity to speak publicly about his worries.'
  RETURNING profile_id INTO STRICT target_id;

  IF EXISTS (SELECT FROM profile_sources WHERE profile_id = target_id
    AND url = 'https://drive.google.com/file/d/1pCsIT-Gq886LISx7uOtE3zSvRvqhHril/view') THEN
    RAISE EXCEPTION 'Duplicate daniel-kokotajlo source: U.S. District Court for the District of Rhode Island';
  END IF;
  INSERT INTO profile_sources (id, profile_id, url, title, platform, source_type, published_date)
  VALUES ('f0de1217-0003-4000-8000-000000000002', target_id,
    'https://drive.google.com/file/d/1pCsIT-Gq886LISx7uOtE3zSvRvqhHril/view', 'Sworn declaration of Daniel Kokotajlo (Exhibit 3, ¶¶ 8, 80)',
    'U.S. District Court for the District of Rhode Island', 'first_party', '2026-12-16');
  IF EXISTS (SELECT FROM profile_sources WHERE profile_id = target_id
    AND url = 'https://80000hours.org/podcast/episodes/daniel-kokotajlo-ai-2027-updates-china-robot-economy/') THEN
    RAISE EXCEPTION 'Duplicate daniel-kokotajlo source: 80,000 Hours';
  END IF;
  INSERT INTO profile_sources (id, profile_id, url, title, platform, source_type, published_date)
  VALUES ('f0de1217-0003-4000-8000-000000000005', target_id,
    'https://80000hours.org/podcast/episodes/daniel-kokotajlo-ai-2027-updates-china-robot-economy/', 'Daniel Kokotajlo on what a hyperspeed robot economy might look like',
    '80,000 Hours', 'first_party', '2025-10-20');

  UPDATE profiles SET
    stated_reason = 'Korbak believes OpenAI fired him for warning that researchers could lose the ability to monitor how AI models reason.',
    departure_context = 'Korbak said OpenAI cited contact with a third party through unapproved channels but did not name the person or channel. He understood this to mean his Signal exchanges with Ryan Greenblatt of METR. Korbak was OpenAI’s technical contact for METR’s investigation of the Hugging Face incident. He said he never received written reasons for his dismissal.

OpenAI says the three employees mishandled sensitive information. OpenAI denies retaliation. In an October 29, 2026 letter, 20 House Democrats led by Rep. Greg Casar asked OpenAI to explain the dismissals and protect whistleblowers.',
    departure_date = '2026-10-01',
    departure_date_precision = 'day',
    departure_date_note = 'Korbak said OpenAI notified him of his dismissal on September 30, 2026. He listed October 1 as his last day of employment.',
    last_reviewed_at = '2026-12-17',
    reviewer = 'Source review: Exhibit 13 (2026-12-17)'
  WHERE slug = 'tomek-korbak' AND name = 'Tomek Korbak' AND status = 'published' AND company = 'OpenAI'
    AND departure_type = 'fired' AND motive_evidence = 'alleged'
    AND headline_counted = false AND claim_status = 'contested'
    AND effective_departure_date IS NULL
    AND stated_reason = 'Korbak was fired from OpenAI. He believes his warnings about losing the ability to monitor AI reasoning led to his dismissal. He says the company cited his communication with independent evaluator METR, which was part of his job.'
    AND departure_context = 'Korbak was OpenAI’s technical contact for METR’s Hugging Face investigation. In a joint letter with Jasmine Wang and Mikita Balesni, he defended that collaboration and warned that the dismissals could discourage independent safety work. OpenAI says the three mishandled sensitive information in breach of company procedures. OpenAI denies retaliation. In an October 23 NPR interview, Korbak described repeated visits by METR as the investigation expanded. He said OpenAI was broadly acting in good faith, but that the investigation was restricted. In an October 23 response, external researcher Ryan Greenblatt denied facilitating architecture leaks or receiving proprietary information from the three dismissed researchers. The San Francisco Standard reported that OpenAI said unapproved Signal use was not the only reason for the dismissals. In an October 29, 2026 letter, 20 House Democrats led by Rep. Greg Casar asked OpenAI to explain the three dismissals and commit to protecting whistleblowers. They requested a response by November 13.'
    AND departure_date = '2026-01-01'
    AND departure_date_precision = 'year'
    AND departure_date_note = 'The dismissals were publicly reported on October 1, 2026. The exact departure dates are not confirmed.'
    AND last_reviewed_at = '2026-11-01'
    AND reviewer = 'Congressional letter source review for local preview (2026-11-01)'
  RETURNING id INTO STRICT target_id;

  IF EXISTS (SELECT FROM profile_sources WHERE profile_id = target_id
    AND url = 'https://drive.google.com/file/d/1SxVYmPhduJChIJxivgC97iT8WNhWiuOi/view') THEN
    RAISE EXCEPTION 'Duplicate tomek-korbak source: U.S. District Court for the District of Rhode Island';
  END IF;
  INSERT INTO profile_sources (id, profile_id, url, title, platform, source_type, published_date)
  VALUES ('f0de1217-0003-4000-8000-000000000003', target_id,
    'https://drive.google.com/file/d/1SxVYmPhduJChIJxivgC97iT8WNhWiuOi/view', 'Sworn declaration of Tomasz Korbak (Exhibit 13, ¶¶ 4, 8–11)',
    'U.S. District Court for the District of Rhode Island', 'first_party', '2026-12-16');

  UPDATE profiles SET
    departure_context = 'Balesni said OpenAI cited his use of unapproved channels and accused him of trying to obtain restricted information for improper purposes. He believed the second allegation referred to his request for permission to read a draft report by METR. He said he needed it to help investigate the Hugging Face incident.

OpenAI says the three employees mishandled sensitive information. OpenAI denies retaliation. In an October 29, 2026 letter, 20 House Democrats led by Rep. Greg Casar asked OpenAI to explain the dismissals and protect whistleblowers.',
    departure_date = '2026-10-01',
    departure_date_precision = 'day',
    departure_date_note = 'Balesni said OpenAI notified him of his dismissal on September 30, 2026. He listed October 1 as his last day of employment.',
    last_reviewed_at = '2026-12-17',
    reviewer = 'Source review: Exhibit 9 (2026-12-17)'
  WHERE slug = 'mikita-balesni' AND name = 'Mikita Balesni' AND status = 'published' AND company = 'OpenAI'
    AND departure_type = 'fired' AND motive_evidence = 'alleged'
    AND headline_counted = false AND claim_status = 'contested'
    AND effective_departure_date IS NULL
    AND departure_context = 'Balesni worked on alignment evaluations and monitoring AI reasoning. The joint letter says he coordinated external safety work with senior leadership, checked with his managers, and removed sensitive details before sharing materials. OpenAI says the three mishandled sensitive information in breach of company procedures. OpenAI denies retaliation. In an October 23 NPR interview, Balesni said investigators asked to see Signal conversations on the researchers’ personal phones a week before their dismissals, and that they complied. In an October 23 response, external researcher Ryan Greenblatt denied facilitating architecture leaks or receiving proprietary information from the three dismissed researchers. The San Francisco Standard reported that OpenAI said unapproved Signal use was not the only reason for the dismissals. In an October 29, 2026 letter, 20 House Democrats led by Rep. Greg Casar asked OpenAI to explain the three dismissals and commit to protecting whistleblowers. They requested a response by November 13.'
    AND departure_date = '2026-01-01'
    AND departure_date_precision = 'year'
    AND departure_date_note = 'The dismissals were publicly reported on October 1, 2026. The exact departure dates are not confirmed.'
    AND last_reviewed_at = '2026-11-01'
    AND reviewer = 'Congressional letter source review for local preview (2026-11-01)'
  RETURNING id INTO STRICT target_id;

  IF EXISTS (SELECT FROM profile_sources WHERE profile_id = target_id
    AND url = 'https://drive.google.com/file/d/1Kz_GzqzYc5KudTj0g5sORfyjnxZKUAVD/view') THEN
    RAISE EXCEPTION 'Duplicate mikita-balesni source: U.S. District Court for the District of Rhode Island';
  END IF;
  INSERT INTO profile_sources (id, profile_id, url, title, platform, source_type, published_date)
  VALUES ('f0de1217-0003-4000-8000-000000000004', target_id,
    'https://drive.google.com/file/d/1Kz_GzqzYc5KudTj0g5sORfyjnxZKUAVD/view', 'Sworn declaration of Mykyta Baliesnyi (Exhibit 9, ¶¶ 4, 13–16)',
    'U.S. District Court for the District of Rhode Island', 'first_party', '2026-12-16');
END $$;
COMMIT;
