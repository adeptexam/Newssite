ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS manual_views integer NOT NULL DEFAULT 0;

CREATE OR REPLACE FUNCTION public.guard_manual_views()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE _is_admin boolean;
BEGIN
  IF NEW.manual_views < 0 THEN
    RAISE EXCEPTION 'manual views cannot be negative';
  END IF;

  _is_admin := public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'superadmin');

  IF TG_OP = 'INSERT' THEN
    IF NEW.manual_views <> 0 AND NOT _is_admin THEN
      NEW.manual_views := 0;
    END IF;
  ELSIF NEW.manual_views IS DISTINCT FROM OLD.manual_views AND NOT _is_admin THEN
    NEW.manual_views := OLD.manual_views;
  END IF;

  RETURN NEW;
END; $$;

REVOKE ALL ON FUNCTION public.guard_manual_views() FROM anon, authenticated, public;

DROP TRIGGER IF EXISTS posts_guard_manual_views ON public.posts;
CREATE TRIGGER posts_guard_manual_views
BEFORE INSERT OR UPDATE ON public.posts
FOR EACH ROW EXECUTE FUNCTION public.guard_manual_views();