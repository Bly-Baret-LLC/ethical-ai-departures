DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM profiles p JOIN publications w ON w.profile_id = p.id
    WHERE p.slug = 'daniel-kokotajlo' AND p.headline_counted AND p.motive_evidence = 'direct'
      AND p.departure_context LIKE '%kept the equity%' AND p.stated_reason NOT ILIKE '%forfeit%'
      AND w.url = 'https://www.lesswrong.com/posts/6Xgy6CAf2jqHhynHL/what-2026-looks-like'
      AND w.abstract NOT ILIKE '%equity%') THEN RAISE EXCEPTION 'Check Kokotajlo correction'; END IF;
  IF NOT EXISTS (SELECT FROM profiles WHERE slug = 'jeffrey-wu' AND company = 'OpenAI'
    AND departure_date = '2024-07-01' AND departure_date_precision = 'month'
    AND departure_context LIKE '%May 2026%' AND motive_evidence = 'direct' AND headline_counted)
    THEN RAISE EXCEPTION 'Check Wu dates'; END IF;
  IF (SELECT count(*) FROM profile_sources s JOIN profiles p ON p.id = s.profile_id
      WHERE s.source_type = 'first_party' AND (p.slug, s.url) IN (
        ('jeffrey-wu', 'https://drive.google.com/file/d/1HkdC5cgxtGtza5qKjw5lLr796LTGMNni/view'),
        ('daniel-kokotajlo', 'https://drive.google.com/file/d/1pCsIT-Gq886LISx7uOtE3zSvRvqhHril/view'),
        ('tomek-korbak', 'https://drive.google.com/file/d/1SxVYmPhduJChIJxivgC97iT8WNhWiuOi/view'),
        ('mikita-balesni', 'https://drive.google.com/file/d/1Kz_GzqzYc5KudTj0g5sORfyjnxZKUAVD/view'),
        ('daniel-kokotajlo', 'https://80000hours.org/podcast/episodes/daniel-kokotajlo-ai-2027-updates-china-robot-economy/')
      )) <> 5 THEN RAISE EXCEPTION 'Check source attribution'; END IF;
END $$;
