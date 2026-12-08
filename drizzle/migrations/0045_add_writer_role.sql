ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'writer';

CREATE OR REPLACE FUNCTION public.is_writer(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role::text = 'writer')
$$;
GRANT EXECUTE ON FUNCTION public.is_writer(uuid) TO authenticated, service_role;

-- Writers: own stories only, may publish directly.
CREATE POLICY "Writers view own posts" ON public.posts FOR SELECT TO authenticated
  USING (public.is_writer(auth.uid()) AND author_id = auth.uid());
CREATE POLICY "Writers insert own posts" ON public.posts FOR INSERT TO authenticated
  WITH CHECK (public.is_writer(auth.uid()) AND author_id = auth.uid()
    AND status = ANY (ARRAY['draft','review','scheduled','published']));
CREATE POLICY "Writers update own posts" ON public.posts FOR UPDATE TO authenticated
  USING (public.is_writer(auth.uid()) AND author_id = auth.uid())
  WITH CHECK (public.is_writer(auth.uid()) AND author_id = auth.uid()
    AND status = ANY (ARRAY['draft','review','scheduled','published']));

-- Guard: reporters stay draft/review; writers keep authorship and can't set editorial flags.
CREATE OR REPLACE FUNCTION public.guard_reporter_posts()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF auth.uid() IS NOT NULL AND NOT public.is_staff(auth.uid()) AND public.is_reporter(auth.uid()) THEN
    IF NEW.status NOT IN ('draft','review') THEN
      RAISE EXCEPTION 'Reporters can only save drafts or submit for review';
    END IF;
    NEW.author_id := auth.uid();
    NEW.is_featured := false;
    NEW.is_breaking := false;
    NEW.published_at := NULL;
    NEW.scheduled_at := NULL;
    NEW.manual_views := COALESCE(OLD.manual_views, 0);
  ELSIF auth.uid() IS NOT NULL AND NOT public.is_staff(auth.uid()) AND public.is_writer(auth.uid()) THEN
    NEW.author_id := auth.uid();
    NEW.is_featured := COALESCE(OLD.is_featured, false);
    NEW.is_breaking := COALESCE(OLD.is_breaking, false);
    NEW.is_sample := COALESCE(OLD.is_sample, false);
    NEW.manual_views := COALESCE(OLD.manual_views, 0);
  END IF;
  RETURN NEW;
END $function$;

-- Media library: writers get the same own-files access as reporters.
DROP POLICY IF EXISTS "Newsroom reads media" ON public.media_assets;
CREATE POLICY "Newsroom reads media" ON public.media_assets FOR SELECT TO authenticated
  USING (public.is_staff(auth.uid()) OR public.is_reporter(auth.uid()) OR public.is_writer(auth.uid()));
DROP POLICY IF EXISTS "Newsroom uploads media" ON public.media_assets;
CREATE POLICY "Newsroom uploads media" ON public.media_assets FOR INSERT TO authenticated
  WITH CHECK ((public.is_staff(auth.uid()) OR public.is_reporter(auth.uid()) OR public.is_writer(auth.uid())) AND uploaded_by = auth.uid());

DROP POLICY IF EXISTS "Newsroom reads own library files" ON storage.objects;
CREATE POLICY "Newsroom reads own library files" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'site-assets' AND (storage.foldername(name))[1] = 'media' AND (storage.foldername(name))[2] = (auth.uid())::text
    AND (public.is_staff(auth.uid()) OR public.is_reporter(auth.uid()) OR public.is_writer(auth.uid())));
DROP POLICY IF EXISTS "Newsroom uploads own library files" ON storage.objects;
CREATE POLICY "Newsroom uploads own library files" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'site-assets' AND (storage.foldername(name))[1] = 'media' AND (storage.foldername(name))[2] = (auth.uid())::text
    AND (public.is_staff(auth.uid()) OR public.is_reporter(auth.uid()) OR public.is_writer(auth.uid())));
DROP POLICY IF EXISTS "Newsroom deletes own library files" ON storage.objects;
CREATE POLICY "Newsroom deletes own library files" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'site-assets' AND (storage.foldername(name))[1] = 'media' AND (storage.foldername(name))[2] = (auth.uid())::text
    AND (public.is_staff(auth.uid()) OR public.is_reporter(auth.uid()) OR public.is_writer(auth.uid())));

-- Admins may grant/revoke writer like editor/reporter.
DROP POLICY IF EXISTS "Admins grant newsroom roles" ON public.user_roles;
CREATE POLICY "Admins grant newsroom roles" ON public.user_roles FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role) AND (role)::text = ANY (ARRAY['editor','writer','reporter']));
DROP POLICY IF EXISTS "Admins revoke newsroom roles" ON public.user_roles;
CREATE POLICY "Admins revoke newsroom roles" ON public.user_roles FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role) AND (role)::text = ANY (ARRAY['editor','writer','reporter']));
