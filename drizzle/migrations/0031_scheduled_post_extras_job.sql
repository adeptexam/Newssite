CREATE TABLE IF NOT EXISTS public.job_tokens (
  name text PRIMARY KEY,
  token text NOT NULL DEFAULT encode(extensions.gen_random_bytes(32), 'hex'),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.job_tokens TO service_role;
ALTER TABLE public.job_tokens ENABLE ROW LEVEL SECURITY;
-- No policies: only the backend service role can read job tokens.
INSERT INTO public.job_tokens (name) VALUES ('scheduled_extras') ON CONFLICT (name) DO NOTHING;