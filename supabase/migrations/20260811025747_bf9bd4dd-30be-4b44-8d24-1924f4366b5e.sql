ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS initial_views integer NOT NULL DEFAULT 0;

CREATE OR REPLACE FUNCTION public.guard_initial_views()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF COALESCE(NEW.initial_views,0) <> 0
       AND NOT (has_role(auth.uid(),'admin') OR has_role(auth.uid(),'superadmin')) THEN
      NEW.initial_views := 0;
    END IF;
  ELSIF TG_OP = 'UPDATE' THEN
    IF COALESCE(NEW.initial_views,0) IS DISTINCT FROM COALESCE(OLD.initial_views,0)
       AND NOT (has_role(auth.uid(),'admin') OR has_role(auth.uid(),'superadmin')) THEN
      NEW.initial_views := OLD.initial_views;
    END IF;
  END IF;
  RETURN NEW;
END; $$;

DROP TRIGGER IF EXISTS posts_guard_initial_views ON public.posts;
CREATE TRIGGER posts_guard_initial_views
BEFORE INSERT OR UPDATE ON public.posts
FOR EACH ROW EXECUTE FUNCTION public.guard_initial_views();