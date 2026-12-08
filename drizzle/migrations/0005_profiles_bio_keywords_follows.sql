ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS bio text, ADD COLUMN IF NOT EXISTS facebook_url text, ADD COLUMN IF NOT EXISTS twitter_url text, ADD COLUMN IF NOT EXISTS youtube_url text, ADD COLUMN IF NOT EXISTS website_url text;
ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS seo_keywords text[] NOT NULL DEFAULT '{}';

CREATE TABLE public.category_follows (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  category_id uuid NOT NULL REFERENCES public.categories(id) ON DELETE CASCADE,
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, category_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.category_follows TO authenticated;
GRANT ALL ON public.category_follows TO service_role;
ALTER TABLE public.category_follows ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own follows" ON public.category_follows FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP FUNCTION IF EXISTS public.author_profile(uuid);
CREATE FUNCTION public.author_profile(_id uuid)
RETURNS TABLE(id uuid, username text, avatar_url text, joined_at timestamptz, role text, bio text, facebook_url text, twitter_url text, youtube_url text, website_url text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT p.id, COALESCE(NULLIF(trim(p.full_name),''), split_part(p.email,'@',1)), p.avatar_url, p.created_at,
    (SELECT r.role::text FROM public.user_roles r WHERE r.user_id = p.id ORDER BY r.role LIMIT 1),
    p.bio, p.facebook_url, p.twitter_url, p.youtube_url, p.website_url
  FROM public.profiles p WHERE p.id = _id
$$;