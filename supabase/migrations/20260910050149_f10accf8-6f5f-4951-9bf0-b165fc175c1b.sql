-- 1. Fold manual starting views into real views, then drop the manual field
UPDATE public.posts SET views = COALESCE(views,0) + COALESCE(initial_views,0) WHERE COALESCE(initial_views,0) > 0;
DROP TRIGGER IF EXISTS posts_guard_initial_views ON public.posts;
DROP FUNCTION IF EXISTS public.guard_initial_views();
ALTER TABLE public.posts DROP COLUMN IF EXISTS initial_views;

-- 2. Mark existing seeded posts as samples
ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS is_sample boolean NOT NULL DEFAULT false;
UPDATE public.posts SET is_sample = true;

-- 3. Comments moderation: new comments start pending
ALTER TABLE public.post_comments ALTER COLUMN is_approved SET DEFAULT false;

-- 4. Ad event tracking
CREATE TABLE IF NOT EXISTS public.ad_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ad_id uuid REFERENCES public.ads(id) ON DELETE CASCADE,
  slot text NOT NULL,
  kind text NOT NULL CHECK (kind IN ('impression','click')),
  source text NOT NULL DEFAULT 'house',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.ad_events TO authenticated;
GRANT ALL ON public.ad_events TO service_role;
ALTER TABLE public.ad_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Staff read ad events" ON public.ad_events FOR SELECT TO authenticated USING (is_staff(auth.uid()));
CREATE INDEX IF NOT EXISTS ad_events_created_idx ON public.ad_events (created_at DESC);
CREATE INDEX IF NOT EXISTS ad_events_slot_idx ON public.ad_events (slot);

CREATE OR REPLACE FUNCTION public.log_ad_event(_ad_id uuid, _slot text, _kind text, _source text DEFAULT 'house')
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF _kind NOT IN ('impression','click') THEN
    RAISE EXCEPTION 'invalid kind';
  END IF;
  INSERT INTO public.ad_events (ad_id, slot, kind, source)
  VALUES (_ad_id, _slot, _kind, COALESCE(NULLIF(_source,''),'house'));
END; $$;

-- 5. Site settings (AdSense publisher id, estimated rates)
CREATE TABLE IF NOT EXISTS public.site_settings (
  key text PRIMARY KEY,
  value text,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.site_settings TO anon, authenticated;
GRANT ALL ON public.site_settings TO service_role;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Settings are public" ON public.site_settings FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins manage settings" ON public.site_settings FOR ALL TO authenticated
  USING (has_role(auth.uid(),'admin') OR has_role(auth.uid(),'superadmin'))
  WITH CHECK (has_role(auth.uid(),'admin') OR has_role(auth.uid(),'superadmin'));
CREATE TRIGGER site_settings_set_updated_at BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

INSERT INTO public.site_settings (key, value) VALUES
  ('adsense_client',''), ('adsense_enabled','false'),
  ('rate_cpm','120'), ('rate_cpc','8'), ('currency','रु')
ON CONFLICT (key) DO NOTHING;