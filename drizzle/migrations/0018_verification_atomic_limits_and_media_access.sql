CREATE OR REPLACE FUNCTION public.hit_rate_limit(_bucket text, _max integer, _window_seconds integer)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE n integer;
BEGIN
  IF _bucket IS NULL OR length(_bucket) = 0 OR length(_bucket) > 512 OR _max < 1 OR _max > 10000 OR _window_seconds < 1 OR _window_seconds > 86400 THEN
    RAISE EXCEPTION 'Invalid rate limit parameters';
  END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended(_bucket, 0));
  DELETE FROM public.auth_rate_limits WHERE bucket = _bucket AND created_at <= clock_timestamp() - make_interval(secs => _window_seconds);
  SELECT count(*) INTO n FROM public.auth_rate_limits WHERE bucket = _bucket AND created_at > clock_timestamp() - make_interval(secs => _window_seconds);
  IF n >= _max THEN RETURN false; END IF;
  INSERT INTO public.auth_rate_limits(bucket) VALUES (_bucket);
  RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.hit_rate_limit(text,integer,integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.hit_rate_limit(text,integer,integer) TO service_role;
CREATE POLICY "Newsroom reads own library files" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'site-assets' AND (storage.foldername(name))[1] = 'media' AND (storage.foldername(name))[2] = auth.uid()::text AND (public.is_staff(auth.uid()) OR public.is_reporter(auth.uid())));
CREATE POLICY "Newsroom uploads own library files" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'site-assets' AND (storage.foldername(name))[1] = 'media' AND (storage.foldername(name))[2] = auth.uid()::text AND (public.is_staff(auth.uid()) OR public.is_reporter(auth.uid())));
CREATE POLICY "Newsroom deletes own library files" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'site-assets' AND (storage.foldername(name))[1] = 'media' AND (storage.foldername(name))[2] = auth.uid()::text AND (public.is_staff(auth.uid()) OR public.is_reporter(auth.uid())));