CREATE OR REPLACE FUNCTION public.is_reporter(_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role::text = 'reporter')
$$;
REVOKE EXECUTE ON FUNCTION public.is_reporter(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_reporter(uuid) TO authenticated;

CREATE POLICY "Reporters view own posts" ON public.posts FOR SELECT TO authenticated
  USING (public.is_reporter(auth.uid()) AND author_id = auth.uid());
CREATE POLICY "Reporters insert own drafts" ON public.posts FOR INSERT TO authenticated
  WITH CHECK (public.is_reporter(auth.uid()) AND author_id = auth.uid() AND status IN ('draft','review'));
CREATE POLICY "Reporters update own drafts" ON public.posts FOR UPDATE TO authenticated
  USING (public.is_reporter(auth.uid()) AND author_id = auth.uid() AND status IN ('draft','review'))
  WITH CHECK (public.is_reporter(auth.uid()) AND author_id = auth.uid() AND status IN ('draft','review'));

CREATE OR REPLACE FUNCTION public.guard_reporter_posts()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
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
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS posts_guard_reporter ON public.posts;
CREATE TRIGGER posts_guard_reporter BEFORE INSERT OR UPDATE ON public.posts
  FOR EACH ROW EXECUTE FUNCTION public.guard_reporter_posts();

CREATE POLICY "Admins view all roles" ON public.user_roles FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins grant newsroom roles" ON public.user_roles FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin') AND role::text IN ('editor','reporter'));
CREATE POLICY "Admins revoke newsroom roles" ON public.user_roles FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin') AND role::text IN ('editor','reporter'));