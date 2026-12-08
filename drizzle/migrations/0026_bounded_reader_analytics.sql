CREATE FUNCTION public.post_read_stats(_days integer, _from timestamptz, _to timestamptz)
RETURNS TABLE (post_id uuid, title text, slug text, category_np text, published_at timestamptz, readers bigint, avg_seconds numeric, total_seconds bigint, avg_scroll numeric, depth_25 bigint, depth_50 bigint, depth_75 bigint, depth_100 bigint, reached_comments bigint, reached_related bigint, reached_end bigint)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
BEGIN
  IF NOT public.is_staff(auth.uid()) THEN RAISE EXCEPTION 'not authorised'; END IF;
  IF _from IS NULL OR _to IS NULL OR _from > _to THEN RAISE EXCEPTION 'invalid date range'; END IF;
  RETURN QUERY
  SELECT p.id, p.title, p.slug, c.name_np, p.published_at,
    count(r.id), COALESCE(round(avg(r.seconds_read)::numeric, 1), 0), COALESCE(sum(r.seconds_read), 0),
    COALESCE(round(avg(r.scroll_depth)::numeric, 1), 0),
    count(*) FILTER (WHERE r.scroll_depth >= 25), count(*) FILTER (WHERE r.scroll_depth >= 50),
    count(*) FILTER (WHERE r.scroll_depth >= 75), count(*) FILTER (WHERE r.scroll_depth >= 100),
    count(*) FILTER (WHERE r.section_reached IN ('comments','end')),
    count(*) FILTER (WHERE r.section_reached IN ('related','comments','end')),
    count(*) FILTER (WHERE r.section_reached = 'end')
  FROM public.post_reads r JOIN public.posts p ON p.id = r.post_id
  LEFT JOIN public.categories c ON c.id = p.category_id
  WHERE r.created_at >= _from AND r.created_at <= _to
  GROUP BY p.id, p.title, p.slug, c.name_np, p.published_at
  ORDER BY count(r.id) DESC;
END; $$;
REVOKE ALL ON FUNCTION public.post_read_stats(integer, timestamptz, timestamptz) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.post_read_stats(integer, timestamptz, timestamptz) TO authenticated;
COMMENT ON FUNCTION public.post_read_stats(integer, timestamptz, timestamptz) IS 'Inclusive exact reader-session date range; _days retained for client compatibility, explicit boundaries take precedence. Single-argument legacy overload remains for published clients.';