DROP POLICY IF EXISTS "Public read corrections of published" ON public.post_corrections;
CREATE POLICY "Public read corrections of published"
ON public.post_corrections
FOR SELECT
TO anon, authenticated
USING (EXISTS (SELECT 1 FROM public.posts p WHERE p.id = post_corrections.post_id AND p.status = 'published'));