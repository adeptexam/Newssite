CREATE TABLE public.ai_usage_daily (
  day date NOT NULL DEFAULT (now() AT TIME ZONE 'utc')::date,
  engine text NOT NULL,
  requests integer NOT NULL DEFAULT 0,
  tokens bigint NOT NULL DEFAULT 0,
  PRIMARY KEY (day, engine)
);
GRANT ALL ON public.ai_usage_daily TO service_role;
ALTER TABLE public.ai_usage_daily ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.ai_usage_limits (
  engine text PRIMARY KEY,
  daily_token_limit bigint NOT NULL DEFAULT 1000000 CHECK (daily_token_limit > 0)
);
GRANT ALL ON public.ai_usage_limits TO service_role;
ALTER TABLE public.ai_usage_limits ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.record_ai_usage(_engine text, _tokens bigint)
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  INSERT INTO public.ai_usage_daily(day, engine, requests, tokens)
  VALUES ((now() AT TIME ZONE 'utc')::date, left(_engine, 80), 1, greatest(coalesce(_tokens,0),0))
  ON CONFLICT (day, engine) DO UPDATE SET requests = ai_usage_daily.requests + 1, tokens = ai_usage_daily.tokens + EXCLUDED.tokens;
$$;
REVOKE ALL ON FUNCTION public.record_ai_usage(text, bigint) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_ai_usage(text, bigint) TO service_role;

CREATE OR REPLACE FUNCTION public.comment_guard() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE b text := lower(NEW.body);
BEGIN
  IF NEW.user_id IS NOT NULL AND NEW.parent_id IS NULL AND NOT public.is_staff(NEW.user_id) AND EXISTS (
    SELECT 1 FROM public.post_comments WHERE post_id=NEW.post_id AND user_id=NEW.user_id AND parent_id IS NULL AND status<>'rejected') THEN
    RAISE EXCEPTION 'one_comment_per_post' USING ERRCODE='P0001';
  END IF;
  IF b ~ '(sex|porn|xxx|nude|fuck|bitch|randi|machikne|muji|chikne|lado|puti|गाली|रण्डी|मुजी|चिक्ने|मादरचोद|भालु|लाडो|पुती)'
     OR b ~ '(https?://|www\.|casino|betting|bet365|crypto|loan offer|whatsapp\s*\+?\d|telegram|earn money|click here)'
     OR b ~ '(.)\1{9,}' THEN
    NEW.tone := 'sensitive'; NEW.status := 'pending'; NEW.is_approved := false;
  ELSE
    NEW.status := 'approved'; NEW.is_approved := true;
    IF b ~ '(राम्रो|धन्यवाद|बधाई|उत्कृष्ट|सही|good|great|thanks)' THEN NEW.tone := 'positive';
    ELSIF b ~ '(नराम्रो|खराब|बेकार|लाज|bad|worst)' THEN NEW.tone := 'negative';
    END IF;
  END IF;
  RETURN NEW;
END $$;