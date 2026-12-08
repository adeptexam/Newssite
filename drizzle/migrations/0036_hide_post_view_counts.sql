ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS total_views integer GENERATED ALWAYS AS (views + manual_views) STORED;

-- Only the combined count is readable through the API; raw recorded/manual counts stay private.
REVOKE SELECT ON public.posts FROM anon, authenticated;
GRANT SELECT (id,title,slug,excerpt,content,image_url,category_id,author_id,author_name,status,is_featured,is_breaking,published_at,created_at,updated_at,scheduled_at,is_sample,source_name,source_url,seo_keywords,audio_url,audio_status,rejection_note,video_url,total_views)
  ON public.posts TO anon, authenticated;
GRANT ALL ON public.posts TO service_role;

CREATE OR REPLACE FUNCTION public.post_view_counts(_post_id uuid)
RETURNS TABLE(views integer, manual_views integer, total_views integer)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'superadmin') THEN
    RAISE EXCEPTION 'Only the superadmin can view manual views' USING ERRCODE = '42501';
  END IF;
  RETURN QUERY SELECT p.views, p.manual_views, p.total_views FROM public.posts p WHERE p.id = _post_id;
END $$;
REVOKE ALL ON FUNCTION public.post_view_counts(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.post_view_counts(uuid) TO authenticated;

-- New posts must be filed under the creator unless an admin/superadmin assigns them.
DROP POLICY IF EXISTS "Own posts only unless admin (insert)" ON public.posts;
CREATE POLICY "Own posts only unless admin (insert)" ON public.posts AS RESTRICTIVE FOR INSERT TO authenticated
  WITH CHECK (author_id = auth.uid() OR public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'superadmin'));