DROP POLICY IF EXISTS "Feelings are public" ON public.post_feelings;
CREATE POLICY "Feelings of published posts are public" ON public.post_feelings FOR SELECT TO anon, authenticated
USING (EXISTS (SELECT 1 FROM public.posts p WHERE p.id = post_id AND p.status = 'published') OR public.is_staff(auth.uid()));
DROP POLICY IF EXISTS "Reactions are public" ON public.post_reactions;
CREATE POLICY "Reactions of published posts are public" ON public.post_reactions FOR SELECT TO anon, authenticated
USING (EXISTS (SELECT 1 FROM public.posts p WHERE p.id = post_id AND p.status = 'published') OR public.is_staff(auth.uid()));