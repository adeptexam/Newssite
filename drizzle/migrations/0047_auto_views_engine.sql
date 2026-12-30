ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS manual_views_cap integer NOT NULL DEFAULT 0;
ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS rewritten_at timestamptz;
CREATE INDEX IF NOT EXISTS posts_views_growth_idx ON public.posts (published_at DESC) WHERE status = 'published';

CREATE OR REPLACE FUNCTION public.posts_touch()
RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public' AS $$
BEGIN
  IF (NEW.manual_views IS DISTINCT FROM OLD.manual_views OR NEW.views IS DISTINCT FROM OLD.views OR NEW.manual_views_cap IS DISTINCT FROM OLD.manual_views_cap)
     AND (to_jsonb(NEW) - 'manual_views' - 'views' - 'manual_views_cap' - 'total_views' - 'updated_at')
       = (to_jsonb(OLD) - 'manual_views' - 'views' - 'manual_views_cap' - 'total_views' - 'updated_at') THEN
    NEW.updated_at := OLD.updated_at;
  ELSE
    NEW.updated_at := now();
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS posts_set_updated_at ON public.posts;
CREATE TRIGGER posts_set_updated_at BEFORE UPDATE ON public.posts FOR EACH ROW EXECUTE FUNCTION public.posts_touch();

-- Deterministic per-post cap: 75k–300k, weighted by title length and breaking/featured.
CREATE OR REPLACE FUNCTION public.views_cap_for(_id uuid, _title text, _hot boolean)
RETURNS integer LANGUAGE sql IMMUTABLE SET search_path TO 'public' AS $$
  SELECT LEAST(300000, 75000
    + (abs(hashtext(_id::text)) % 150001)
    + LEAST(length(coalesce(_title,'')), 100) * 250
    + CASE WHEN _hot THEN 50000 ELSE 0 END)::int
$$;

CREATE OR REPLACE FUNCTION public.grow_manual_views()
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE n integer;
BEGIN
  UPDATE public.posts p SET
    manual_views_cap = CASE WHEN p.manual_views_cap = 0 THEN public.views_cap_for(p.id, p.title, p.is_breaking OR p.is_featured) ELSE p.manual_views_cap END,
    manual_views = LEAST(
      CASE WHEN p.manual_views_cap = 0 THEN public.views_cap_for(p.id, p.title, p.is_breaking OR p.is_featured) ELSE p.manual_views_cap END,
      p.manual_views + 750 + (abs(hashtext(p.id::text || floor(extract(epoch from now())/300)::text)) % 4251)
        * (0.6 + LEAST(length(coalesce(p.title,'')), 100) / 250.0))::int
  WHERE p.id IN (
    SELECT id FROM public.posts
    WHERE status = 'published' AND is_sample = false
      AND (manual_views_cap = 0 OR manual_views < manual_views_cap)
    ORDER BY published_at DESC NULLS LAST LIMIT 400);
  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n;
END $$;
REVOKE EXECUTE ON FUNCTION public.grow_manual_views() FROM PUBLIC, anon, authenticated;

-- One-time upgrade of every existing post: own cap, current views 35–90% of it.
UPDATE public.posts SET
  manual_views_cap = public.views_cap_for(id, title, is_breaking OR is_featured),
  manual_views = (public.views_cap_for(id, title, is_breaking OR is_featured)
    * (0.35 + (abs(hashtext(id::text || 'v')) % 56) / 100.0))::int;

INSERT INTO public.job_tokens(name, token) VALUES ('news_import_lock', '0') ON CONFLICT (name) DO NOTHING;