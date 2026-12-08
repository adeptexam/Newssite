DROP POLICY IF EXISTS "Signed-in read role permissions" ON public.role_permissions;
CREATE POLICY "Staff read role permissions" ON public.role_permissions
  FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));

CREATE TABLE IF NOT EXISTS public.auth_rate_limits (
  id bigserial PRIMARY KEY,
  bucket text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.auth_rate_limits TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.auth_rate_limits_id_seq TO service_role;
ALTER TABLE public.auth_rate_limits ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS auth_rate_limits_bucket_time ON public.auth_rate_limits (bucket, created_at);

CREATE OR REPLACE FUNCTION public.hit_rate_limit(_bucket text, _max integer, _window_seconds integer)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE n integer;
BEGIN
  DELETE FROM public.auth_rate_limits WHERE created_at < now() - interval '1 day';
  SELECT count(*) INTO n FROM public.auth_rate_limits
    WHERE bucket = _bucket AND created_at > now() - make_interval(secs => _window_seconds);
  IF n >= _max THEN RETURN false; END IF;
  INSERT INTO public.auth_rate_limits(bucket) VALUES (_bucket);
  RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.hit_rate_limit(text, integer, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.hit_rate_limit(text, integer, integer) TO service_role;