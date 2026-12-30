ALTER TABLE public.post_comments ADD COLUMN IF NOT EXISTS tone text NOT NULL DEFAULT 'neutral';
ALTER TABLE public.post_comments ADD CONSTRAINT post_comments_tone_chk CHECK (tone IN ('positive','neutral','negative','sensitive'));
CREATE OR REPLACE FUNCTION public.comment_guard() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE b text := lower(NEW.body);
BEGIN
  IF NEW.user_id IS NOT NULL AND NEW.parent_id IS NULL AND NOT public.is_staff(NEW.user_id) AND EXISTS (
    SELECT 1 FROM public.post_comments WHERE post_id=NEW.post_id AND user_id=NEW.user_id AND parent_id IS NULL AND status<>'rejected') THEN
    RAISE EXCEPTION 'one_comment_per_post' USING ERRCODE='P0001';
  END IF;
  IF b ~ '(sex|porn|fuck|bitch|randi|machikne|muji|chikne|गाली|रण्डी|मुजी|चिक्ने|मादरचोद|भालु)' THEN
    NEW.tone := 'sensitive'; NEW.status := 'pending'; NEW.is_approved := false;
  ELSIF b ~ '(राम्रो|धन्यवाद|बधाई|उत्कृष्ट|सही|good|great|thanks)' THEN NEW.tone := 'positive';
  ELSIF b ~ '(नराम्रो|खराब|बेकार|लाज|bad|worst)' THEN NEW.tone := 'negative';
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS post_comments_guard ON public.post_comments;
CREATE TRIGGER post_comments_guard BEFORE INSERT ON public.post_comments FOR EACH ROW EXECUTE FUNCTION public.comment_guard();