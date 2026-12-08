ALTER TABLE public.site_pages ADD COLUMN IF NOT EXISTS view_count integer NOT NULL DEFAULT 0;
ALTER TABLE public.site_pages ADD COLUMN IF NOT EXISTS manual_views integer NOT NULL DEFAULT 0;
CREATE OR REPLACE FUNCTION public.record_page_view(_slug text)
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  UPDATE public.site_pages SET view_count = view_count + 1
  WHERE slug = _slug AND (status = 'published' OR (status = 'scheduled' AND scheduled_at <= now()));
$$;
REVOKE ALL ON FUNCTION public.record_page_view(text) FROM public;
GRANT EXECUTE ON FUNCTION public.record_page_view(text) TO anon, authenticated;