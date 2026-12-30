CREATE OR REPLACE FUNCTION public.queue_story_audio(_ids uuid[])
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE pid uuid; n integer := 0; tok text;
BEGIN
  SELECT token INTO tok FROM public.job_tokens WHERE name = 'story_audio';
  IF tok IS NULL THEN RETURN 0; END IF;
  FOREACH pid IN ARRAY coalesce(_ids, '{}'::uuid[]) LOOP
    EXIT WHEN n >= 10;
    PERFORM net.http_post(
      url := 'https://newsify-your-spot.lovable.app/api/public/story-audio',
      headers := jsonb_build_object('Content-Type', 'application/json', 'x-job-token', tok),
      body := jsonb_build_object('post_id', pid),
      timeout_milliseconds := 120000
    );
    n := n + 1;
  END LOOP;
  RETURN n;
END;
$$;
REVOKE ALL ON FUNCTION public.queue_story_audio(uuid[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.queue_story_audio(uuid[]) TO service_role;