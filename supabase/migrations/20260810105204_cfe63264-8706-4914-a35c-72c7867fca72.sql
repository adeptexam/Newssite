-- Subcategory support
ALTER TABLE public.categories
  ADD COLUMN IF NOT EXISTS parent_id uuid REFERENCES public.categories(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS description text;

CREATE INDEX IF NOT EXISTS categories_parent_id_idx ON public.categories(parent_id);
CREATE UNIQUE INDEX IF NOT EXISTS categories_slug_key ON public.categories(slug);

-- Scheduled publishing support
ALTER TABLE public.posts
  ADD COLUMN IF NOT EXISTS scheduled_at timestamptz;

CREATE INDEX IF NOT EXISTS posts_status_published_at_idx ON public.posts(status, published_at DESC);
CREATE INDEX IF NOT EXISTS posts_scheduled_idx ON public.posts(scheduled_at) WHERE status = 'scheduled';
CREATE UNIQUE INDEX IF NOT EXISTS posts_slug_key ON public.posts(slug);

-- Public visibility stays limited to genuinely published posts
DROP POLICY IF EXISTS "Published posts are public" ON public.posts;
CREATE POLICY "Published posts are public"
ON public.posts
FOR SELECT
TO anon, authenticated
USING (status = 'published' AND (published_at IS NULL OR published_at <= now()));

-- Auto-publish scheduled posts
CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA extensions;

CREATE OR REPLACE FUNCTION public.publish_due_posts()
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  UPDATE public.posts
     SET status = 'published',
         published_at = COALESCE(published_at, scheduled_at, now())
   WHERE status = 'scheduled'
     AND scheduled_at IS NOT NULL
     AND scheduled_at <= now();
$$;

REVOKE ALL ON FUNCTION public.publish_due_posts() FROM PUBLIC, anon, authenticated;

SELECT cron.unschedule('publish-due-posts')
WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'publish-due-posts');

SELECT cron.schedule(
  'publish-due-posts',
  '* * * * *',
  $$ SELECT public.publish_due_posts(); $$
);