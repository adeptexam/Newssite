ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS audio_url text, ADD COLUMN IF NOT EXISTS audio_status text NOT NULL DEFAULT 'none';
ALTER TABLE public.ads ADD COLUMN IF NOT EXISTS image_path text;

CREATE POLICY "Staff read ad images" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'ad-images' AND public.is_staff(auth.uid()));
CREATE POLICY "Staff upload ad images" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'ad-images' AND public.is_staff(auth.uid()));
CREATE POLICY "Staff update ad images" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'ad-images' AND public.is_staff(auth.uid()));
CREATE POLICY "Staff delete ad images" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'ad-images' AND public.is_staff(auth.uid()));
CREATE POLICY "Staff read article audio" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'article-audio' AND public.is_staff(auth.uid()));