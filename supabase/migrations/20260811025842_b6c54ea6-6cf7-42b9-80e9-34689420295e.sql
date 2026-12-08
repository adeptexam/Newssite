CREATE OR REPLACE FUNCTION public.increment_post_views(_slug text)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  UPDATE public.posts
     SET views = views + 1
   WHERE slug = _slug
     AND status = 'published';
$$;

REVOKE EXECUTE ON FUNCTION public.increment_post_views(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.increment_post_views(text) TO anon, authenticated;