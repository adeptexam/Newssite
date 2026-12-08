CREATE OR REPLACE FUNCTION public.request_scheduled_extras()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF OLD.status = 'scheduled' AND NEW.status = 'published' AND NEW.audio_status = 'none' THEN
    PERFORM net.http_post(
      url := 'https://newsify-your-spot.lovable.app/api/public/scheduled-extras',
      headers := jsonb_build_object('Content-Type', 'application/json', 'x-job-token', (SELECT token FROM public.job_tokens WHERE name = 'scheduled_extras')),
      body := jsonb_build_object('post_id', NEW.id),
      timeout_milliseconds := 120000
    );
  END IF;
  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  -- Never block publishing if the request can't be queued.
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS posts_request_scheduled_extras ON public.posts;
CREATE TRIGGER posts_request_scheduled_extras
AFTER UPDATE OF status ON public.posts
FOR EACH ROW EXECUTE FUNCTION public.request_scheduled_extras();