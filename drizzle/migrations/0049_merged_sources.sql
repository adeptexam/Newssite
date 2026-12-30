CREATE TABLE public.merged_sources (
  source_url text PRIMARY KEY,
  post_id uuid NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  source_name text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.merged_sources TO authenticated;
GRANT ALL ON public.merged_sources TO service_role;
ALTER TABLE public.merged_sources ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Staff read merged sources" ON public.merged_sources FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));