DROP POLICY "Public reads published stories" ON public.web_stories;
CREATE POLICY "Anyone reads published stories" ON public.web_stories FOR SELECT TO anon, authenticated USING (status = 'published');
CREATE POLICY "Staff read all stories" ON public.web_stories FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));