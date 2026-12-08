CREATE OR REPLACE FUNCTION public.guard_manual_views()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
DECLARE _super boolean;
BEGIN
  IF NEW.manual_views < 0 THEN RAISE EXCEPTION 'manual views cannot be negative'; END IF;
  IF auth.uid() IS NULL THEN RETURN NEW; END IF;
  _super := public.has_role(auth.uid(), 'superadmin');
  IF TG_OP = 'INSERT' THEN
    IF NEW.manual_views <> 0 AND NOT _super THEN NEW.manual_views := 0; END IF;
  ELSIF NEW.manual_views IS DISTINCT FROM OLD.manual_views AND NOT _super THEN
    NEW.manual_views := OLD.manual_views;
  END IF;
  RETURN NEW;
END; $$;

DROP POLICY IF EXISTS "Own posts only unless admin (update)" ON public.posts;
CREATE POLICY "Own posts only unless admin (update)" ON public.posts AS RESTRICTIVE FOR UPDATE TO authenticated
USING (author_id = auth.uid() OR public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'superadmin'))
WITH CHECK (author_id = auth.uid() OR public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'superadmin'));

DROP POLICY IF EXISTS "Own posts only unless admin (delete)" ON public.posts;
CREATE POLICY "Own posts only unless admin (delete)" ON public.posts AS RESTRICTIVE FOR DELETE TO authenticated
USING (author_id = auth.uid() OR public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'superadmin'));