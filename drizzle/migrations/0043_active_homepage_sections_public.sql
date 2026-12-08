DROP POLICY IF EXISTS "Anyone reads sections" ON public.homepage_sections;
CREATE POLICY "Active sections are public" ON public.homepage_sections FOR SELECT TO anon, authenticated
USING (is_active OR public.is_staff(auth.uid()));