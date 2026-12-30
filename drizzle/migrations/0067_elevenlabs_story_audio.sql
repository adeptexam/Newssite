CREATE TABLE public.tts_usage (
  month date PRIMARY KEY,
  chars integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.tts_usage TO service_role;
ALTER TABLE public.tts_usage ENABLE ROW LEVEL SECURITY;
-- No policies: only the backend service role reads or writes ElevenLabs usage.

CREATE OR REPLACE FUNCTION public.reserve_tts_chars(_month date, _chars integer, _allowed integer)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE ok boolean;
BEGIN
  INSERT INTO public.tts_usage (month, chars) VALUES (_month, 0) ON CONFLICT (month) DO NOTHING;
  UPDATE public.tts_usage
     SET chars = GREATEST(0, chars + _chars), updated_at = now()
   WHERE month = _month AND (_allowed IS NULL OR chars + _chars <= _allowed)
  RETURNING true INTO ok;
  RETURN coalesce(ok, false);
END;
$$;
REVOKE ALL ON FUNCTION public.reserve_tts_chars(date, integer, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reserve_tts_chars(date, integer, integer) TO service_role;

INSERT INTO public.job_tokens (name) VALUES ('story_audio') ON CONFLICT (name) DO NOTHING;

CREATE OR REPLACE FUNCTION public.request_story_audio()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.status = 'published'
     AND (TG_OP = 'INSERT' OR OLD.status NOT IN ('published', 'scheduled'))
     AND coalesce(NEW.audio_url, '') NOT LIKE '%.mp3%'
     AND coalesce(NEW.is_sample, false) = false THEN
    PERFORM net.http_post(
      url := 'https://newsify-your-spot.lovable.app/api/public/story-audio',
      headers := jsonb_build_object('Content-Type', 'application/json', 'x-job-token', (SELECT token FROM public.job_tokens WHERE name = 'story_audio')),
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
REVOKE EXECUTE ON FUNCTION public.request_story_audio() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS posts_request_story_audio ON public.posts;
CREATE TRIGGER posts_request_story_audio
AFTER INSERT OR UPDATE OF status ON public.posts
FOR EACH ROW EXECUTE FUNCTION public.request_story_audio();