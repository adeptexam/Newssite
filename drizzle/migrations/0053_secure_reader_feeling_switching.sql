CREATE TABLE public.reader_feelings (
  post_id uuid NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  feeling text NOT NULL CHECK (feeling IN ('happy','sad','surprised','excited','angry')),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (post_id, user_id)
);
GRANT SELECT ON public.reader_feelings TO authenticated;
GRANT ALL ON public.reader_feelings TO service_role;
ALTER TABLE public.reader_feelings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Readers see only their own feeling" ON public.reader_feelings FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));

CREATE OR REPLACE FUNCTION public.react_to_post(_post_id uuid, _feeling text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  reader uuid := auth.uid();
  previous text;
BEGIN
  IF reader IS NULL THEN RAISE EXCEPTION 'Sign in to react' USING ERRCODE = '42501'; END IF;
  IF _feeling IS NULL OR _feeling NOT IN ('happy','sad','surprised','excited','angry') THEN RAISE EXCEPTION 'Invalid feeling' USING ERRCODE = '22023'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.posts WHERE id = _post_id AND status = 'published') THEN RAISE EXCEPTION 'Published story required' USING ERRCODE = '42501'; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended('reader-feeling:' || reader::text || ':' || _post_id::text, 0));
  SELECT feeling INTO previous FROM public.reader_feelings WHERE post_id = _post_id AND user_id = reader;
  IF previous = _feeling THEN RETURN; END IF;
  IF NOT public.hit_rate_limit('reader-feeling:' || reader::text, 30, 60) THEN RAISE EXCEPTION 'Please wait before reacting again' USING ERRCODE = 'P0001'; END IF;
  IF previous IS NOT NULL THEN
    UPDATE public.post_feelings SET count = GREATEST(0, count - 1), updated_at = now() WHERE post_id = _post_id AND feeling = previous;
  END IF;
  INSERT INTO public.reader_feelings(post_id,user_id,feeling) VALUES (_post_id,reader,_feeling)
  ON CONFLICT (post_id,user_id) DO UPDATE SET feeling = EXCLUDED.feeling, updated_at = now();
  INSERT INTO public.post_feelings(post_id,feeling,count) VALUES (_post_id,_feeling,1)
  ON CONFLICT (post_id,feeling) DO UPDATE SET count = public.post_feelings.count + 1, updated_at = now();
END;
$$;
REVOKE ALL ON FUNCTION public.react_to_post(uuid,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.react_to_post(uuid,text) TO authenticated, service_role;