DO $$ BEGIN
 IF (SELECT count(*) FROM profiles WHERE slug IN ('ben-mann','jack-clark','sam-mccandlish','tom-brown')
   AND status = 'published' AND headline_counted AND company = 'OpenAI') <> 4 THEN
   RAISE EXCEPTION 'Four eligible profiles expected'; END IF;
 IF (SELECT count(*) FROM profiles WHERE slug IN ('ben-mann','sam-mccandlish','tom-brown')
   AND departure_date IS NULL AND departure_date_precision = 'unknown' AND departure_date_note IS NOT NULL) <> 3 THEN
   RAISE EXCEPTION 'Unknown dates must remain null with explanatory notes'; END IF;
 IF NOT EXISTS (SELECT 1 FROM profiles WHERE slug = 'jack-clark' AND departure_date = '2020-01-01'
   AND departure_date_precision = 'year') THEN RAISE EXCEPTION 'Clark year precision lost'; END IF;
 IF (SELECT count(*) FROM profiles WHERE slug IN ('sam-mccandlish','tom-brown') AND motive_evidence = 'reported') <> 2 THEN
   RAISE EXCEPTION 'Reporting attribution lost'; END IF;
 IF (SELECT count(*) FROM profile_sources s JOIN profiles p ON p.id=s.profile_id
   WHERE p.slug IN ('ben-mann','jack-clark','sam-mccandlish','tom-brown')
   AND s.url='https://neurips.cc/media/Press/Dario_Amodei_Press_Statement_OpenAI.pdf') <> 4 THEN
   RAISE EXCEPTION 'Role sources missing'; END IF;
 IF EXISTS (SELECT 1 FROM profiles WHERE slug IN ('ben-mann','jack-clark','sam-mccandlish','tom-brown') AND photo_url IS NOT NULL) THEN
   RAISE EXCEPTION 'Initials avatar expected'; END IF;
END $$;
