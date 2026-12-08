
CREATE TABLE public.post_feelings (
  post_id uuid NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  feeling text NOT NULL,
  count integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (post_id, feeling)
);
GRANT SELECT ON public.post_feelings TO anon, authenticated;
GRANT ALL ON public.post_feelings TO service_role;
ALTER TABLE public.post_feelings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Feelings are public" ON public.post_feelings FOR SELECT TO anon, authenticated USING (true);

CREATE OR REPLACE FUNCTION public.react_to_post(_post_id uuid, _feeling text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF _feeling NOT IN ('happy','sad','surprised','excited','angry') THEN
    RAISE EXCEPTION 'invalid feeling';
  END IF;
  INSERT INTO public.post_feelings (post_id, feeling, count)
  VALUES (_post_id, _feeling, 1)
  ON CONFLICT (post_id, feeling)
  DO UPDATE SET count = public.post_feelings.count + 1, updated_at = now();
END; $$;

CREATE TABLE public.ads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slot text NOT NULL,
  image_url text,
  link_url text,
  html text,
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ads_slot_idx ON public.ads (slot, sort_order);
GRANT SELECT ON public.ads TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ads TO authenticated;
GRANT ALL ON public.ads TO service_role;
ALTER TABLE public.ads ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Active ads are public" ON public.ads FOR SELECT TO anon, authenticated
  USING (is_active = true AND (starts_at IS NULL OR starts_at <= now()) AND (ends_at IS NULL OR ends_at >= now()));
CREATE POLICY "Staff view all ads" ON public.ads FOR SELECT TO authenticated USING (is_staff(auth.uid()));
CREATE POLICY "Staff insert ads" ON public.ads FOR INSERT TO authenticated WITH CHECK (is_staff(auth.uid()));
CREATE POLICY "Staff update ads" ON public.ads FOR UPDATE TO authenticated USING (is_staff(auth.uid())) WITH CHECK (is_staff(auth.uid()));
CREATE POLICY "Admins delete ads" ON public.ads FOR DELETE TO authenticated
  USING (has_role(auth.uid(),'admin') OR has_role(auth.uid(),'superadmin'));
CREATE TRIGGER ads_set_updated_at BEFORE UPDATE ON public.ads FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
