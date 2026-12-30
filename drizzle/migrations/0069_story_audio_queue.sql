CREATE TABLE public.story_audio_queue (
  post_id uuid PRIMARY KEY REFERENCES public.posts(id) ON DELETE CASCADE,
  reason text NOT NULL DEFAULT 'manual',
  requested_by uuid,
  requested_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.story_audio_queue TO service_role;
ALTER TABLE public.story_audio_queue ENABLE ROW LEVEL SECURITY;
-- No policies: only backend code (after an admin check) reads or writes the audio queue.
CREATE INDEX story_audio_queue_requested_at_idx ON public.story_audio_queue (requested_at);

-- Start the queue with the 20 most visited published stories.
INSERT INTO public.story_audio_queue (post_id, reason)
SELECT id, 'top' FROM public.posts
WHERE status = 'published' AND coalesce(is_sample, false) = false
ORDER BY views DESC, published_at DESC LIMIT 20
ON CONFLICT DO NOTHING;