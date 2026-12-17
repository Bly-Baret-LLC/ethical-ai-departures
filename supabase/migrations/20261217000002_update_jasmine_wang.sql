BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
LOCK TABLE profiles, profile_sources IN SHARE ROW EXCLUSIVE MODE;
DO $$
DECLARE
  wang_id uuid;
BEGIN
  UPDATE profiles SET
    departure_date = '2026-10-01',
    departure_date_precision = 'day',
    departure_date_note = 'Wang said OpenAI notified her of her dismissal on September 30, 2026. She listed October 1 as her last day of employment.',
    stated_reason = 'Wang disputed OpenAI’s explanation for firing her. She said the dismissals of three safety staff could discourage colleagues from raising concerns or working with outside researchers.',
    departure_context = 'Wang said OpenAI cited repeated access to an executive’s inbox. She said she had permission to use it for recruiting, had asked IT to remove access and notified the executive within minutes of opening a sensitive email by mistake. OpenAI says the three employees mishandled sensitive information. OpenAI denies retaliation.

In a sworn statement filed in December 2026, Wang said executives pressed staff to shorten outside safety reviews, often to a few days. She said she understood that an internal Slack channel called “agent-swarms-are-safe” was meant to make the case for resuming work quickly rather than examine the risks in depth.

In an October 29, 2026 letter, 20 House Democrats led by Rep. Greg Casar asked OpenAI to explain the dismissals and protect whistleblowers.',
    last_reviewed_at = '2026-12-17',
    reviewer = 'Source review: Jasmine Wang’s sworn declaration (2026-12-17)'
  WHERE slug = 'jasmine-wang' AND name = 'Jasmine Wang' AND company = 'OpenAI'
    AND status = 'published' AND departure_type = 'fired' AND NOT headline_counted
    AND motive_evidence = 'alleged' AND claim_status = 'contested'
    AND effective_departure_date IS NULL AND correction_note IS NULL
    AND departure_date = '2026-01-01'
    AND departure_date_precision = 'year'
    AND departure_date_note = 'The dismissals were publicly reported on October 1, 2026. The exact departure dates are not confirmed.'
    AND stated_reason = 'Wang was fired from OpenAI. She challenged the reason given for her dismissal and warned that staff could be pushed out for raising concerns or working with outside safety groups.'
    AND departure_context = 'The letter says Wang’s access to an executive’s inbox was authorized for recruiting and remained active after she requested its removal. It says she promptly reported opening a sensitive email by mistake. OpenAI says the three mishandled sensitive information in breach of company procedures. OpenAI denies retaliation. In an October 29, 2026 letter, 20 House Democrats led by Rep. Greg Casar asked OpenAI to explain the three dismissals and commit to protecting whistleblowers. They requested a response by November 13.'
    AND last_reviewed_at = '2026-11-01'
    AND reviewer = 'Congressional letter source review for local preview (2026-11-01)'
  RETURNING id INTO STRICT wang_id;

  IF EXISTS (SELECT FROM profile_sources WHERE profile_id = wang_id AND url = 'https://drive.google.com/file/d/1EgM0J8-Cn8YN3iwRtrm-LYB5aON9YLj1/view') THEN
    RAISE EXCEPTION 'Wang declaration already linked';
  END IF;
  INSERT INTO profile_sources (profile_id, id, url, title, platform, source_type, published_date)
  VALUES (wang_id, 'f0de1217-0002-4000-8000-000000000001',
    'https://drive.google.com/file/d/1EgM0J8-Cn8YN3iwRtrm-LYB5aON9YLj1/view',
    'Sworn declaration of Jasmine Wang (Exhibit 15, ¶¶ 4–10, 18, 21)',
    'U.S. District Court for the District of Rhode Island',
    'first_party',
    '2026-12-16');
END $$;
COMMIT;
