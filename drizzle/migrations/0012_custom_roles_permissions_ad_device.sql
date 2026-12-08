
ALTER TABLE public.ad_events ADD COLUMN IF NOT EXISTS device text NOT NULL DEFAULT 'desktop';
CREATE INDEX IF NOT EXISTS ad_events_ad_idx ON public.ad_events (ad_id, created_at);

DROP FUNCTION IF EXISTS public.log_ad_event(uuid, text, text, text);
CREATE FUNCTION public.log_ad_event(_ad_id uuid, _slot text, _kind text, _source text DEFAULT 'house', _device text DEFAULT 'desktop')
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF _kind NOT IN ('impression','click') THEN RAISE EXCEPTION 'invalid kind'; END IF;
  INSERT INTO public.ad_events (ad_id, slot, kind, source, device)
  VALUES (_ad_id, _slot, _kind, COALESCE(NULLIF(_source,''),'house'),
    CASE WHEN _device IN ('mobile','tablet','desktop') THEN _device ELSE 'desktop' END);
END; $$;
GRANT EXECUTE ON FUNCTION public.log_ad_event(uuid, text, text, text, text) TO anon, authenticated;

CREATE TABLE public.custom_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  description text,
  permissions text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.custom_roles TO authenticated;
GRANT ALL ON public.custom_roles TO service_role;
ALTER TABLE public.custom_roles ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.user_custom_roles (
  user_id uuid NOT NULL,
  role_id uuid NOT NULL REFERENCES public.custom_roles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, role_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_custom_roles TO authenticated;
GRANT ALL ON public.user_custom_roles TO service_role;
ALTER TABLE public.user_custom_roles ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.role_permissions (
  role text PRIMARY KEY,
  permissions text[] NOT NULL DEFAULT '{}',
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.role_permissions TO authenticated;
GRANT ALL ON public.role_permissions TO service_role;
ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_permission(_user_id uuid, _perm text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.has_role(_user_id, 'superadmin')
  OR EXISTS (SELECT 1 FROM public.user_custom_roles ucr JOIN public.custom_roles cr ON cr.id = ucr.role_id
             WHERE ucr.user_id = _user_id AND _perm = ANY(cr.permissions))
$$;

CREATE OR REPLACE FUNCTION public.my_permissions()
RETURNS text[] LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT COALESCE(array_agg(DISTINCT p), '{}') FROM (
    SELECT unnest(cr.permissions) p FROM public.user_custom_roles ucr JOIN public.custom_roles cr ON cr.id = ucr.role_id WHERE ucr.user_id = auth.uid()
    UNION
    SELECT unnest(rp.permissions) FROM public.role_permissions rp JOIN public.user_roles ur ON ur.role::text = rp.role WHERE ur.user_id = auth.uid()
  ) s
$$;
GRANT EXECUTE ON FUNCTION public.my_permissions() TO authenticated;

CREATE POLICY "Superadmins manage custom roles" ON public.custom_roles FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'superadmin')) WITH CHECK (public.has_role(auth.uid(),'superadmin'));
CREATE POLICY "Admins read custom roles" ON public.custom_roles FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(),'admin'));
CREATE POLICY "Superadmins manage custom role grants" ON public.user_custom_roles FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'superadmin')) WITH CHECK (public.has_role(auth.uid(),'superadmin'));
CREATE POLICY "Admins and owners read custom role grants" ON public.user_custom_roles FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "Superadmins manage role permissions" ON public.role_permissions FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'superadmin')) WITH CHECK (public.has_role(auth.uid(),'superadmin'));
CREATE POLICY "Signed-in read role permissions" ON public.role_permissions FOR SELECT TO authenticated USING (true);

-- Custom-role grants (additive to built-in role policies)
CREATE POLICY "Custom: write own drafts" ON public.posts FOR INSERT TO authenticated
  WITH CHECK (public.has_permission(auth.uid(),'posts.write') AND author_id = auth.uid() AND status IN ('draft','review'));
CREATE POLICY "Custom: update own drafts" ON public.posts FOR UPDATE TO authenticated
  USING (public.has_permission(auth.uid(),'posts.write') AND author_id = auth.uid() AND status IN ('draft','review'))
  WITH CHECK (public.has_permission(auth.uid(),'posts.write') AND author_id = auth.uid() AND status IN ('draft','review'));
CREATE POLICY "Custom: read own posts" ON public.posts FOR SELECT TO authenticated
  USING (public.has_permission(auth.uid(),'posts.write') AND author_id = auth.uid());
CREATE POLICY "Custom: edit all posts" ON public.posts FOR ALL TO authenticated
  USING (public.has_permission(auth.uid(),'posts.edit_all')) WITH CHECK (public.has_permission(auth.uid(),'posts.edit_all'));
CREATE POLICY "Custom: delete posts" ON public.posts FOR DELETE TO authenticated
  USING (public.has_permission(auth.uid(),'posts.delete'));
CREATE POLICY "Custom: moderate comments" ON public.post_comments FOR ALL TO authenticated
  USING (public.has_permission(auth.uid(),'comments.moderate')) WITH CHECK (public.has_permission(auth.uid(),'comments.moderate'));
CREATE POLICY "Custom: manage ads" ON public.ads FOR ALL TO authenticated
  USING (public.has_permission(auth.uid(),'ads.manage')) WITH CHECK (public.has_permission(auth.uid(),'ads.manage'));
CREATE POLICY "Custom: ad reports" ON public.ad_events FOR SELECT TO authenticated
  USING (public.has_permission(auth.uid(),'ads.manage') OR public.has_permission(auth.uid(),'analytics.view'));
CREATE POLICY "Custom: manage categories" ON public.categories FOR ALL TO authenticated
  USING (public.has_permission(auth.uid(),'categories.manage')) WITH CHECK (public.has_permission(auth.uid(),'categories.manage'));
CREATE POLICY "Custom: manage settings" ON public.site_settings FOR ALL TO authenticated
  USING (public.has_permission(auth.uid(),'settings.manage')) WITH CHECK (public.has_permission(auth.uid(),'settings.manage'));
CREATE POLICY "Custom: read analytics" ON public.post_reads FOR SELECT TO authenticated
  USING (public.has_permission(auth.uid(),'analytics.view'));
