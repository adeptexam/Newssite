-- lovable-cron-fallback-reviewed: RSS sources offer no webhooks, so the feed must be polled; scheduled posts need a timed publisher. User informed of 144 runs/day and cost.
CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA extensions;
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;

SELECT cron.unschedule('fetch-news-feed') WHERE EXISTS (
  SELECT 1 FROM cron.job WHERE jobname = 'fetch-news-feed'
);

SELECT cron.schedule(
  'fetch-news-feed',
  '*/30 * * * *',
  $$
  SELECT net.http_post(
    url := 'https://njuemnrmxmmkvjvbzqvn.supabase.co/functions/v1/fetch-news',
    headers := '{"Content-Type": "application/json", "apikey": "sb_publishable_IHpI1kMUnRo3NdyzyBbOcw_m5tNkyZz"}'::jsonb,
    body := '{}'::jsonb
  );
  $$
);

SELECT cron.unschedule('publish-due-posts') WHERE EXISTS (
  SELECT 1 FROM cron.job WHERE jobname = 'publish-due-posts'
);
SELECT cron.schedule('publish-due-posts', '*/15 * * * *', $$ SELECT public.publish_due_posts(); $$);