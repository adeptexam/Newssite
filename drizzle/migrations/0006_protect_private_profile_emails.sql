DROP POLICY "Profiles are viewable by everyone" ON public.profiles;
CREATE POLICY "Owners and staff read private profiles" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id OR public.is_staff(auth.uid()));
REVOKE SELECT ON public.profiles FROM anon;
GRANT SELECT ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
CREATE OR REPLACE FUNCTION public.author_profile(_id uuid)
RETURNS TABLE(id uuid, username text, avatar_url text, joined_at timestamp with time zone, role text, bio text, facebook_url text, twitter_url text, youtube_url text, website_url text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
SELECT p.id, COALESCE(NULLIF(trim(p.full_name), ''), 'लेखक'), p.avatar_url, p.created_at,
(SELECT r.role::text FROM public.user_roles r WHERE r.user_id = p.id ORDER BY r.role LIMIT 1),
p.bio, p.facebook_url, p.twitter_url, p.youtube_url, p.website_url
FROM public.profiles p WHERE p.id = _id
$$;
REVOKE ALL ON FUNCTION public.author_profile(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.author_profile(uuid) TO anon, authenticated, service_role;