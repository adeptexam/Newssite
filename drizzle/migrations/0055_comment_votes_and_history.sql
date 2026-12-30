ALTER TABLE public.post_comments ADD COLUMN IF NOT EXISTS likes_count integer NOT NULL DEFAULT 0, ADD COLUMN IF NOT EXISTS dislikes_count integer NOT NULL DEFAULT 0;
CREATE TABLE public.comment_votes (comment_id uuid NOT NULL REFERENCES public.post_comments(id) ON DELETE CASCADE, user_id uuid NOT NULL, vote smallint NOT NULL CHECK (vote IN (-1,1)), created_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (comment_id, user_id));
GRANT SELECT ON public.comment_votes TO authenticated;
GRANT ALL ON public.comment_votes TO service_role;
ALTER TABLE public.comment_votes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own votes readable" ON public.comment_votes FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE OR REPLACE FUNCTION public.vote_comment(_comment_id uuid, _vote smallint) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE old smallint; uid uuid := auth.uid();
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'sign in required'; END IF;
  IF _vote NOT IN (-1,0,1) THEN RAISE EXCEPTION 'invalid vote'; END IF;
  IF NOT EXISTS (SELECT 1 FROM post_comments WHERE id=_comment_id AND is_approved) THEN RAISE EXCEPTION 'not found'; END IF;
  IF NOT public.hit_rate_limit('cvote:'||uid, 60, 60) THEN RAISE EXCEPTION 'too many votes'; END IF;
  SELECT vote INTO old FROM comment_votes WHERE comment_id=_comment_id AND user_id=uid FOR UPDATE;
  IF old IS NOT DISTINCT FROM _vote OR (old IS NULL AND _vote=0) THEN RETURN; END IF;
  IF old = 1 THEN UPDATE post_comments SET likes_count=greatest(likes_count-1,0) WHERE id=_comment_id;
  ELSIF old = -1 THEN UPDATE post_comments SET dislikes_count=greatest(dislikes_count-1,0) WHERE id=_comment_id; END IF;
  IF _vote = 0 THEN DELETE FROM comment_votes WHERE comment_id=_comment_id AND user_id=uid; RETURN; END IF;
  INSERT INTO comment_votes(comment_id,user_id,vote) VALUES (_comment_id,uid,_vote) ON CONFLICT (comment_id,user_id) DO UPDATE SET vote=excluded.vote, created_at=now();
  IF _vote = 1 THEN UPDATE post_comments SET likes_count=likes_count+1 WHERE id=_comment_id;
  ELSE UPDATE post_comments SET dislikes_count=dislikes_count+1 WHERE id=_comment_id; END IF;
END $$;
REVOKE ALL ON FUNCTION public.vote_comment(uuid, smallint) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.vote_comment(uuid, smallint) TO authenticated;
CREATE OR REPLACE FUNCTION public.commenter_history(_user_id uuid) RETURNS TABLE(id uuid, body text, created_at timestamptz, likes_count integer, post_title text, post_slug text) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT c.id, c.body, c.created_at, c.likes_count, p.title, p.slug FROM post_comments c JOIN posts p ON p.id=c.post_id
  WHERE c.user_id=_user_id AND c.is_approved AND p.status='published' ORDER BY c.created_at DESC LIMIT 50
$$;
GRANT EXECUTE ON FUNCTION public.commenter_history(uuid) TO anon, authenticated;