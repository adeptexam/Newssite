CREATE TABLE public.post_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  user_id uuid,
  author_name text NOT NULL,
  body text NOT NULL,
  is_approved boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.post_comments TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.post_comments TO authenticated;
GRANT ALL ON public.post_comments TO service_role;

ALTER TABLE public.post_comments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Approved comments are public"
  ON public.post_comments FOR SELECT
  TO anon, authenticated
  USING (is_approved = true);

CREATE POLICY "Staff view all comments"
  ON public.post_comments FOR SELECT
  TO authenticated
  USING (is_staff(auth.uid()));

CREATE POLICY "Authenticated can comment"
  ON public.post_comments FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Owner or staff can update comment"
  ON public.post_comments FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id OR is_staff(auth.uid()))
  WITH CHECK (auth.uid() = user_id OR is_staff(auth.uid()));

CREATE POLICY "Owner or staff can delete comment"
  ON public.post_comments FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id OR is_staff(auth.uid()));

CREATE TRIGGER post_comments_set_updated_at
  BEFORE UPDATE ON public.post_comments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX post_comments_post_id_idx ON public.post_comments(post_id, created_at DESC);

CREATE TABLE public.post_reactions (
  post_id uuid PRIMARY KEY REFERENCES public.posts(id) ON DELETE CASCADE,
  likes integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.post_reactions TO anon;
GRANT SELECT ON public.post_reactions TO authenticated;
GRANT ALL ON public.post_reactions TO service_role;

ALTER TABLE public.post_reactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Reactions are public"
  ON public.post_reactions FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE OR REPLACE FUNCTION public.like_post(_post_id uuid)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE _likes integer;
BEGIN
  INSERT INTO public.post_reactions (post_id, likes)
  VALUES (_post_id, 1)
  ON CONFLICT (post_id) DO UPDATE
    SET likes = public.post_reactions.likes + 1, updated_at = now()
  RETURNING likes INTO _likes;
  RETURN _likes;
END; $$;