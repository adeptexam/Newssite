GRANT SELECT (attachments) ON public.posts TO anon, authenticated;
GRANT INSERT (attachments), UPDATE (attachments) ON public.posts TO authenticated;
GRANT SELECT (manual_views_cap, rewritten_at) ON public.posts TO authenticated;