ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS attachments jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE public.news_sources ADD COLUMN IF NOT EXISTS site_url text;
ALTER TABLE public.news_sources ADD COLUMN IF NOT EXISTS image_mode text NOT NULL DEFAULT 'keep';
UPDATE public.news_sources SET site_url = regexp_replace(feed_url, '^(https?://[^/]+).*$', '\1') WHERE site_url IS NULL;
UPDATE public.news_sources SET image_mode = 'ai' WHERE feed_url ILIKE '%ratopati%';