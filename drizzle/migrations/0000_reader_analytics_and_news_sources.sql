-- ============ Reader analytics ============
CREATE TABLE public.post_reads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  session_id text NOT NULL,
  seconds_read integer NOT NULL DEFAULT 0,
  scroll_depth integer NOT NULL DEFAULT 0,
  section_reached text NOT NULL DEFAULT 'intro',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (post_id, session_id)
);

GRANT SELECT ON public.post_reads TO authenticated;
GRANT ALL ON public.post_reads TO service_role;

ALTER TABLE public.post_reads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff read analytics" ON public.post_reads
  FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));

CREATE INDEX post_reads_post_idx ON public.post_reads (post_id);
CREATE INDEX post_reads_created_idx ON public.post_reads (created_at DESC);

CREATE OR REPLACE FUNCTION public.record_post_read(
  _post_id uuid,
  _session_id text,
  _seconds integer,
  _scroll_depth integer,
  _section text
) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF _session_id IS NULL OR length(_session_id) < 8 OR length(_session_id) > 64 THEN
    RAISE EXCEPTION 'invalid session';
  END IF;
  IF _section NOT IN ('intro','body','reactions','comments','related','end') THEN
    _section := 'intro';
  END IF;

  INSERT INTO public.post_reads (post_id, session_id, seconds_read, scroll_depth, section_reached)
  VALUES (
    _post_id,
    _session_id,
    LEAST(GREATEST(COALESCE(_seconds, 0), 0), 7200),
    LEAST(GREATEST(COALESCE(_scroll_depth, 0), 0), 100),
    _section
  )
  ON CONFLICT (post_id, session_id) DO UPDATE
    SET seconds_read = GREATEST(public.post_reads.seconds_read, EXCLUDED.seconds_read),
        scroll_depth = GREATEST(public.post_reads.scroll_depth, EXCLUDED.scroll_depth),
        section_reached = CASE
          WHEN array_position(ARRAY['intro','body','reactions','comments','related','end'], EXCLUDED.section_reached)
             > array_position(ARRAY['intro','body','reactions','comments','related','end'], public.post_reads.section_reached)
          THEN EXCLUDED.section_reached ELSE public.post_reads.section_reached END,
        updated_at = now();
END; $$;

REVOKE ALL ON FUNCTION public.record_post_read(uuid, text, integer, integer, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.record_post_read(uuid, text, integer, integer, text) TO anon, authenticated;

-- Aggregated stats for the admin analytics page (staff only)
CREATE OR REPLACE FUNCTION public.post_read_stats(_days integer DEFAULT 30)
RETURNS TABLE (
  post_id uuid,
  title text,
  slug text,
  category_np text,
  published_at timestamptz,
  readers bigint,
  avg_seconds numeric,
  total_seconds bigint,
  avg_scroll numeric,
  depth_25 bigint,
  depth_50 bigint,
  depth_75 bigint,
  depth_100 bigint,
  reached_comments bigint,
  reached_related bigint,
  reached_end bigint
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NOT public.is_staff(auth.uid()) THEN
    RAISE EXCEPTION 'not authorised';
  END IF;

  RETURN QUERY
  SELECT p.id, p.title, p.slug, c.name_np, p.published_at,
         count(r.id),
         COALESCE(round(avg(r.seconds_read)::numeric, 1), 0),
         COALESCE(sum(r.seconds_read), 0),
         COALESCE(round(avg(r.scroll_depth)::numeric, 1), 0),
         count(*) FILTER (WHERE r.scroll_depth >= 25),
         count(*) FILTER (WHERE r.scroll_depth >= 50),
         count(*) FILTER (WHERE r.scroll_depth >= 75),
         count(*) FILTER (WHERE r.scroll_depth >= 100),
         count(*) FILTER (WHERE r.section_reached IN ('comments','related','end')),
         count(*) FILTER (WHERE r.section_reached IN ('related','end')),
         count(*) FILTER (WHERE r.section_reached = 'end')
    FROM public.posts p
    LEFT JOIN public.categories c ON c.id = p.category_id
    LEFT JOIN public.post_reads r
      ON r.post_id = p.id
     AND r.created_at >= now() - make_interval(days => GREATEST(COALESCE(_days, 30), 1))
   GROUP BY p.id, p.title, p.slug, c.name_np, p.published_at
  HAVING count(r.id) > 0
   ORDER BY count(r.id) DESC;
END; $$;

REVOKE ALL ON FUNCTION public.post_read_stats(integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.post_read_stats(integer) TO authenticated;

-- ============ News feed sources ============
CREATE TABLE public.news_sources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  feed_url text NOT NULL UNIQUE,
  category_id uuid REFERENCES public.categories(id) ON DELETE SET NULL,
  is_active boolean NOT NULL DEFAULT true,
  last_fetched_at timestamptz,
  last_status text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.news_sources TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.news_sources TO authenticated;
GRANT ALL ON public.news_sources TO service_role;

ALTER TABLE public.news_sources ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff read sources" ON public.news_sources
  FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));
CREATE POLICY "Admins manage sources" ON public.news_sources
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'superadmin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'superadmin'));

CREATE TRIGGER news_sources_set_updated_at BEFORE UPDATE ON public.news_sources
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Feed articles are traceable back to their origin
ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS source_name text;
ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS source_url text;
CREATE UNIQUE INDEX IF NOT EXISTS posts_source_url_key ON public.posts (source_url) WHERE source_url IS NOT NULL;