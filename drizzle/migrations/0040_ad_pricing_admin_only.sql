DROP POLICY IF EXISTS "Settings are public" ON public.site_settings;
CREATE POLICY "Settings are public" ON public.site_settings FOR SELECT TO anon, authenticated
  USING (key NOT IN ('rate_cpm','rate_cpc','currency'));
DROP POLICY IF EXISTS "Custom: edit settings" ON public.site_settings;
CREATE POLICY "Custom: edit settings" ON public.site_settings FOR ALL TO authenticated
  USING (has_permission(auth.uid(), 'settings.edit') AND key NOT IN ('rate_cpm','rate_cpc','currency'))
  WITH CHECK (has_permission(auth.uid(), 'settings.edit') AND key NOT IN ('rate_cpm','rate_cpc','currency'));