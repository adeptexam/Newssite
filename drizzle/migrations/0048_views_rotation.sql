CREATE OR REPLACE FUNCTION public.grow_manual_views()
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE n integer; slot integer := (floor(extract(epoch from now())/300))::bigint % 10;
BEGIN
  UPDATE public.posts p SET
    manual_views_cap = CASE WHEN p.manual_views_cap = 0 THEN public.views_cap_for(p.id, p.title, p.is_breaking OR p.is_featured) ELSE p.manual_views_cap END,
    manual_views = LEAST(
      CASE WHEN p.manual_views_cap = 0 THEN public.views_cap_for(p.id, p.title, p.is_breaking OR p.is_featured) ELSE p.manual_views_cap END,
      p.manual_views + 750 + ((abs(hashtext(p.id::text || floor(extract(epoch from now())/300)::text)) % 4251)
        * (0.6 + LEAST(length(coalesce(p.title,'')), 100) / 250.0))::int)
  WHERE p.status = 'published' AND p.is_sample = false
    AND (p.manual_views_cap = 0 OR p.manual_views < p.manual_views_cap)
    AND (p.manual_views_cap = 0 OR abs(hashtext(p.id::text)) % 10 = slot);
  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n;
END $$;
REVOKE EXECUTE ON FUNCTION public.grow_manual_views() FROM PUBLIC, anon, authenticated;