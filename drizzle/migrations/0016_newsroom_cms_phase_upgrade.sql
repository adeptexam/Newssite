-- Revisions
CREATE TABLE public.post_revisions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  title text NOT NULL,
  excerpt text,
  content text,
  status text,
  edited_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_post_revisions_post ON public.post_revisions(post_id, created_at DESC);
GRANT SELECT ON public.post_revisions TO authenticated;
GRANT ALL ON public.post_revisions TO service_role;
ALTER TABLE public.post_revisions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Staff read revisions" ON public.post_revisions FOR SELECT TO authenticated
  USING (public.is_staff(auth.uid()) OR public.has_permission(auth.uid(),'posts.edit')
         OR EXISTS (SELECT 1 FROM public.posts p WHERE p.id = post_id AND p.author_id = auth.uid()));

CREATE OR REPLACE FUNCTION public.snapshot_post_revision()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.title IS DISTINCT FROM OLD.title OR NEW.content IS DISTINCT FROM OLD.content OR NEW.excerpt IS DISTINCT FROM OLD.excerpt THEN
    INSERT INTO public.post_revisions(post_id, title, excerpt, content, status, edited_by)
    VALUES (OLD.id, OLD.title, OLD.excerpt, OLD.content, OLD.status, auth.uid());
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER posts_snapshot_revision AFTER UPDATE ON public.posts
  FOR EACH ROW EXECUTE FUNCTION public.snapshot_post_revision();

-- Corrections
CREATE TABLE public.post_corrections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  correction_text text NOT NULL,
  editor_id uuid,
  applied_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_post_corrections_post ON public.post_corrections(post_id);
GRANT SELECT ON public.post_corrections TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.post_corrections TO authenticated;
GRANT ALL ON public.post_corrections TO service_role;
ALTER TABLE public.post_corrections ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read corrections of published" ON public.post_corrections FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.posts p WHERE p.id = post_id AND p.status = 'published') OR public.is_staff(auth.uid()));
CREATE POLICY "Editors manage corrections" ON public.post_corrections FOR ALL TO authenticated
  USING (public.is_staff(auth.uid()) OR public.has_permission(auth.uid(),'posts.publish'))
  WITH CHECK (public.is_staff(auth.uid()) OR public.has_permission(auth.uid(),'posts.publish'));

-- Rejection note
ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS rejection_note text;

-- Static pages
CREATE TABLE public.site_pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  title text NOT NULL,
  content text NOT NULL DEFAULT '',
  seo_description text,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.site_pages TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.site_pages TO authenticated;
GRANT ALL ON public.site_pages TO service_role;
ALTER TABLE public.site_pages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads pages" ON public.site_pages FOR SELECT USING (true);
CREATE POLICY "Settings editors manage pages" ON public.site_pages FOR ALL TO authenticated
  USING (public.has_permission(auth.uid(),'settings.edit'))
  WITH CHECK (public.has_permission(auth.uid(),'settings.edit'));
CREATE TRIGGER site_pages_set_updated_at BEFORE UPDATE ON public.site_pages
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Homepage sections
CREATE TABLE public.homepage_sections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text,
  category_id uuid NOT NULL REFERENCES public.categories(id) ON DELETE CASCADE,
  layout_type text NOT NULL DEFAULT 'grid',
  post_limit int NOT NULL DEFAULT 8,
  sort_order int NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.homepage_sections TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.homepage_sections TO authenticated;
GRANT ALL ON public.homepage_sections TO service_role;
ALTER TABLE public.homepage_sections ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads sections" ON public.homepage_sections FOR SELECT USING (true);
CREATE POLICY "Settings editors manage sections" ON public.homepage_sections FOR ALL TO authenticated
  USING (public.has_permission(auth.uid(),'settings.edit'))
  WITH CHECK (public.has_permission(auth.uid(),'settings.edit'));

-- Media library
CREATE TABLE public.media_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  file_url text NOT NULL,
  file_path text,
  filename text,
  mime_type text,
  alt_text text,
  credit text,
  uploaded_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.media_assets TO authenticated;
GRANT ALL ON public.media_assets TO service_role;
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Newsroom reads media" ON public.media_assets FOR SELECT TO authenticated
  USING (public.is_staff(auth.uid()) OR public.is_reporter(auth.uid()));
CREATE POLICY "Newsroom uploads media" ON public.media_assets FOR INSERT TO authenticated
  WITH CHECK ((public.is_staff(auth.uid()) OR public.is_reporter(auth.uid())) AND uploaded_by = auth.uid());
CREATE POLICY "Owner or staff edit media" ON public.media_assets FOR UPDATE TO authenticated
  USING (public.is_staff(auth.uid()) OR uploaded_by = auth.uid());
CREATE POLICY "Owner or staff delete media" ON public.media_assets FOR DELETE TO authenticated
  USING (public.is_staff(auth.uid()) OR uploaded_by = auth.uid());

-- Audit log
CREATE TABLE public.audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id text,
  details jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_audit_logs_created ON public.audit_logs(created_at DESC);
GRANT SELECT ON public.audit_logs TO authenticated;
GRANT ALL ON public.audit_logs TO service_role;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read audit" ON public.audit_logs FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'superadmin'));

CREATE OR REPLACE FUNCTION public.write_audit_log()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE r jsonb; k text;
BEGIN
  r := to_jsonb(COALESCE(NEW, OLD));
  k := COALESCE(r->>'id', r->>'key', r->>'role', r->>'user_id');
  INSERT INTO public.audit_logs(user_id, action, entity_type, entity_id, details)
  VALUES (auth.uid(), lower(TG_OP), TG_TABLE_NAME, k,
    CASE WHEN TG_TABLE_NAME = 'site_settings' THEN jsonb_build_object('key', r->>'key')
         ELSE r - 'content' - 'html' END);
  RETURN COALESCE(NEW, OLD);
END $$;

CREATE TRIGGER audit_user_roles AFTER INSERT OR UPDATE OR DELETE ON public.user_roles FOR EACH ROW EXECUTE FUNCTION public.write_audit_log();
CREATE TRIGGER audit_user_custom_roles AFTER INSERT OR UPDATE OR DELETE ON public.user_custom_roles FOR EACH ROW EXECUTE FUNCTION public.write_audit_log();
CREATE TRIGGER audit_custom_roles AFTER INSERT OR UPDATE OR DELETE ON public.custom_roles FOR EACH ROW EXECUTE FUNCTION public.write_audit_log();
CREATE TRIGGER audit_role_permissions AFTER INSERT OR UPDATE OR DELETE ON public.role_permissions FOR EACH ROW EXECUTE FUNCTION public.write_audit_log();
CREATE TRIGGER audit_categories AFTER INSERT OR UPDATE OR DELETE ON public.categories FOR EACH ROW EXECUTE FUNCTION public.write_audit_log();
CREATE TRIGGER audit_site_settings AFTER INSERT OR UPDATE OR DELETE ON public.site_settings FOR EACH ROW EXECUTE FUNCTION public.write_audit_log();
CREATE TRIGGER audit_ads AFTER INSERT OR UPDATE OR DELETE ON public.ads FOR EACH ROW EXECUTE FUNCTION public.write_audit_log();
CREATE TRIGGER audit_posts_delete AFTER DELETE ON public.posts FOR EACH ROW EXECUTE FUNCTION public.write_audit_log();

-- Performance indexes
CREATE INDEX IF NOT EXISTS idx_ad_events_ad_created ON public.ad_events(ad_id, created_at);
CREATE INDEX IF NOT EXISTS idx_posts_status_published ON public.posts(status, published_at DESC);

-- Throttle public view counter (per slug + session bucket handled client side; server caps bursts)
CREATE OR REPLACE FUNCTION public.increment_post_views(_slug text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.hit_rate_limit('views:' || _slug || ':' || COALESCE(current_setting('request.headers', true)::jsonb->>'x-forwarded-for','anon'), 3, 600) THEN
    RETURN;
  END IF;
  UPDATE public.posts SET views = views + 1 WHERE slug = _slug AND status = 'published';
END $$;

-- Scheduler
CREATE EXTENSION IF NOT EXISTS pg_cron;