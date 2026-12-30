CREATE TABLE public.guest_post_feelings (
 post_id uuid NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
 visitor_hash text NOT NULL,
 feeling text NOT NULL,
 updated_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(post_id, visitor_hash)
);
GRANT ALL ON public.guest_post_feelings TO service_role;
ALTER TABLE public.guest_post_feelings ENABLE ROW LEVEL SECURITY;
CREATE OR REPLACE FUNCTION public.react_guest_to_post(_post_id uuid, _visitor_hash text, _feeling text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE previous text;
BEGIN
 IF _visitor_hash IS NULL OR _visitor_hash !~ '^[0-9a-f]{64}$' THEN RAISE EXCEPTION 'Invalid visitor'; END IF;
 IF _feeling IS NULL OR _feeling NOT IN ('happy','sad','surprised','excited','angry') THEN RAISE EXCEPTION 'Invalid feeling'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.posts WHERE id=_post_id AND status='published') THEN RAISE EXCEPTION 'Published story required'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('guest-feeling:'||_visitor_hash||':'||_post_id::text,0));
 SELECT feeling INTO previous FROM public.guest_post_feelings WHERE post_id=_post_id AND visitor_hash=_visitor_hash;
 IF previous=_feeling THEN RETURN; END IF;
 IF NOT public.hit_rate_limit('guest-feeling:'||_visitor_hash,30,60) THEN RAISE EXCEPTION 'Please wait before reacting again'; END IF;
 IF previous IS NOT NULL THEN UPDATE public.post_feelings SET count=greatest(0,count-1),updated_at=now() WHERE post_id=_post_id AND feeling=previous; END IF;
 INSERT INTO public.guest_post_feelings(post_id,visitor_hash,feeling) VALUES(_post_id,_visitor_hash,_feeling)
 ON CONFLICT(post_id,visitor_hash) DO UPDATE SET feeling=EXCLUDED.feeling,updated_at=now();
 INSERT INTO public.post_feelings(post_id,feeling,count) VALUES(_post_id,_feeling,1)
 ON CONFLICT(post_id,feeling) DO UPDATE SET count=public.post_feelings.count+1,updated_at=now();
END $$;
REVOKE ALL ON FUNCTION public.react_guest_to_post(uuid,text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.react_guest_to_post(uuid,text,text) TO service_role;