CREATE TABLE public.web_stories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  category text,
  cover_image text,
  slides jsonb NOT NULL DEFAULT '[]'::jsonb,
  status text NOT NULL DEFAULT 'draft',
  sort_order integer NOT NULL DEFAULT 0,
  author_id uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.web_stories TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.web_stories TO authenticated;
GRANT ALL ON public.web_stories TO service_role;
ALTER TABLE public.web_stories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public reads published stories" ON public.web_stories FOR SELECT USING (status = 'published' OR public.is_staff(auth.uid()));
CREATE POLICY "Staff insert stories" ON public.web_stories FOR INSERT TO authenticated WITH CHECK (public.is_staff(auth.uid()) AND NOT public.is_reporter(auth.uid()));
CREATE POLICY "Staff update stories" ON public.web_stories FOR UPDATE TO authenticated USING (public.is_staff(auth.uid()) AND NOT public.is_reporter(auth.uid()));
CREATE POLICY "Staff delete stories" ON public.web_stories FOR DELETE TO authenticated USING (public.is_staff(auth.uid()) AND NOT public.is_reporter(auth.uid()));
CREATE TRIGGER web_stories_updated_at BEFORE UPDATE ON public.web_stories FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();