CREATE POLICY "Admins upload site assets" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'site-assets' AND (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'superadmin')));
CREATE POLICY "Admins read site assets" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'site-assets' AND (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'superadmin')));
CREATE POLICY "Admins update site assets" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'site-assets' AND (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'superadmin')));
CREATE POLICY "Admins delete site assets" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'site-assets' AND (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'superadmin')));