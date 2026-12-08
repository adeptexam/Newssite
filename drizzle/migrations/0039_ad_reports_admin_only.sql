DROP POLICY IF EXISTS "Custom: ad reports" ON public.ad_events;
DROP POLICY IF EXISTS "Staff read ad events" ON public.ad_events;
CREATE POLICY "Admins read ad events" ON public.ad_events FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'admin'::app_role) OR public.has_role(auth.uid(), 'superadmin'::app_role));