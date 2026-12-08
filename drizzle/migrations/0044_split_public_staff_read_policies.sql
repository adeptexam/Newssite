DROP POLICY IF EXISTS "Feelings of published posts are public" ON public.post_feelings;
CREATE POLICY "Feelings of published posts are public" ON public.post_feelings FOR SELECT TO anon, authenticated
USING (EXISTS (SELECT 1 FROM public.posts p WHERE p.id = post_id AND p.status = 'published'));
CREATE POLICY "Staff read all feelings" ON public.post_feelings FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));
DROP POLICY IF EXISTS "Reactions of published posts are public" ON public.post_reactions;
CREATE POLICY "Reactions of published posts are public" ON public.post_reactions FOR SELECT TO anon, authenticated
USING (EXISTS (SELECT 1 FROM public.posts p WHERE p.id = post_id AND p.status = 'published'));
CREATE POLICY "Staff read all reactions" ON public.post_reactions FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));
DROP POLICY IF EXISTS "Active sections are public" ON public.homepage_sections;
CREATE POLICY "Active sections are public" ON public.homepage_sections FOR SELECT TO anon, authenticated USING (is_active);
CREATE POLICY "Staff read all sections" ON public.homepage_sections FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));