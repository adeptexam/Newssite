CREATE OR REPLACE FUNCTION public.perm_aliases(_perm text)
RETURNS text[] LANGUAGE sql IMMUTABLE SET search_path TO 'public' AS $$
  SELECT ARRAY[_perm] || CASE _perm
    WHEN 'posts.create' THEN ARRAY['posts.write']
    WHEN 'posts.view' THEN ARRAY['posts.edit_all']
    WHEN 'posts.edit' THEN ARRAY['posts.edit_all']
    WHEN 'posts.publish' THEN ARRAY['posts.edit_all']
    WHEN 'categories.create' THEN ARRAY['categories.manage']
    WHEN 'categories.edit' THEN ARRAY['categories.manage']
    WHEN 'categories.delete' THEN ARRAY['categories.manage']
    WHEN 'comments.view' THEN ARRAY['comments.moderate']
    WHEN 'comments.edit' THEN ARRAY['comments.moderate']
    WHEN 'comments.delete' THEN ARRAY['comments.moderate']
    WHEN 'ads.view' THEN ARRAY['ads.manage']
    WHEN 'ads.create' THEN ARRAY['ads.manage']
    WHEN 'ads.edit' THEN ARRAY['ads.manage']
    WHEN 'ads.delete' THEN ARRAY['ads.manage']
    WHEN 'settings.edit' THEN ARRAY['settings.manage']
    ELSE ARRAY[]::text[] END
$$;

CREATE OR REPLACE FUNCTION public.has_permission(_user_id uuid, _perm text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT public.has_role(_user_id, 'superadmin')
  OR EXISTS (SELECT 1 FROM public.user_custom_roles ucr JOIN public.custom_roles cr ON cr.id = ucr.role_id
             WHERE ucr.user_id = _user_id AND cr.permissions && public.perm_aliases(_perm))
  OR EXISTS (SELECT 1 FROM public.role_permissions rp JOIN public.user_roles ur ON ur.role::text = rp.role
             WHERE ur.user_id = _user_id AND rp.permissions && public.perm_aliases(_perm))
$$;

DROP POLICY IF EXISTS "Custom: write own drafts" ON public.posts;
DROP POLICY IF EXISTS "Custom: update own drafts" ON public.posts;
DROP POLICY IF EXISTS "Custom: read own posts" ON public.posts;
DROP POLICY IF EXISTS "Custom: edit all posts" ON public.posts;
DROP POLICY IF EXISTS "Custom: delete posts" ON public.posts;
DROP POLICY IF EXISTS "Custom: moderate comments" ON public.post_comments;
DROP POLICY IF EXISTS "Custom: manage ads" ON public.ads;
DROP POLICY IF EXISTS "Custom: ad reports" ON public.ad_events;
DROP POLICY IF EXISTS "Custom: manage categories" ON public.categories;
DROP POLICY IF EXISTS "Custom: manage settings" ON public.site_settings;

CREATE POLICY "Custom: read posts" ON public.posts FOR SELECT TO authenticated
  USING (public.has_permission(auth.uid(), 'posts.view')
    OR (author_id = auth.uid() AND public.has_permission(auth.uid(), 'posts.create')));
CREATE POLICY "Custom: create posts" ON public.posts FOR INSERT TO authenticated
  WITH CHECK ((public.has_permission(auth.uid(), 'posts.create') AND author_id = auth.uid() AND status IN ('draft','review'))
    OR public.has_permission(auth.uid(), 'posts.publish'));
CREATE POLICY "Custom: update posts" ON public.posts FOR UPDATE TO authenticated
  USING ((public.has_permission(auth.uid(), 'posts.create') AND author_id = auth.uid() AND status IN ('draft','review'))
    OR public.has_permission(auth.uid(), 'posts.edit'))
  WITH CHECK ((public.has_permission(auth.uid(), 'posts.create') AND author_id = auth.uid() AND status IN ('draft','review'))
    OR (public.has_permission(auth.uid(), 'posts.edit') AND (status IN ('draft','review') OR public.has_permission(auth.uid(), 'posts.publish'))));
CREATE POLICY "Custom: delete posts" ON public.posts FOR DELETE TO authenticated
  USING (public.has_permission(auth.uid(), 'posts.delete'));

CREATE POLICY "Custom: view comments" ON public.post_comments FOR SELECT TO authenticated
  USING (public.has_permission(auth.uid(), 'comments.view'));
CREATE POLICY "Custom: edit comments" ON public.post_comments FOR UPDATE TO authenticated
  USING (public.has_permission(auth.uid(), 'comments.edit')) WITH CHECK (public.has_permission(auth.uid(), 'comments.edit'));
CREATE POLICY "Custom: reply comments" ON public.post_comments FOR INSERT TO authenticated
  WITH CHECK (public.has_permission(auth.uid(), 'comments.edit'));
CREATE POLICY "Custom: delete comments" ON public.post_comments FOR DELETE TO authenticated
  USING (public.has_permission(auth.uid(), 'comments.delete'));

CREATE POLICY "Custom: view ads" ON public.ads FOR SELECT TO authenticated
  USING (public.has_permission(auth.uid(), 'ads.view'));
CREATE POLICY "Custom: create ads" ON public.ads FOR INSERT TO authenticated
  WITH CHECK (public.has_permission(auth.uid(), 'ads.create'));
CREATE POLICY "Custom: edit ads" ON public.ads FOR UPDATE TO authenticated
  USING (public.has_permission(auth.uid(), 'ads.edit')) WITH CHECK (public.has_permission(auth.uid(), 'ads.edit'));
CREATE POLICY "Custom: delete ads" ON public.ads FOR DELETE TO authenticated
  USING (public.has_permission(auth.uid(), 'ads.delete'));
CREATE POLICY "Custom: ad reports" ON public.ad_events FOR SELECT TO authenticated
  USING (public.has_permission(auth.uid(), 'ads.view') OR public.has_permission(auth.uid(), 'analytics.view'));

CREATE POLICY "Custom: create categories" ON public.categories FOR INSERT TO authenticated
  WITH CHECK (public.has_permission(auth.uid(), 'categories.create'));
CREATE POLICY "Custom: edit categories" ON public.categories FOR UPDATE TO authenticated
  USING (public.has_permission(auth.uid(), 'categories.edit')) WITH CHECK (public.has_permission(auth.uid(), 'categories.edit'));
CREATE POLICY "Custom: delete categories" ON public.categories FOR DELETE TO authenticated
  USING (public.has_permission(auth.uid(), 'categories.delete'));

CREATE POLICY "Custom: edit settings" ON public.site_settings FOR ALL TO authenticated
  USING (public.has_permission(auth.uid(), 'settings.edit')) WITH CHECK (public.has_permission(auth.uid(), 'settings.edit'));