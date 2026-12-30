ALTER TABLE public.post_comments
  ADD COLUMN IF NOT EXISTS parent_id uuid REFERENCES public.post_comments(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS moderated_at timestamptz,
  ADD COLUMN IF NOT EXISTS moderated_by uuid,
  ADD COLUMN IF NOT EXISTS is_staff_reply boolean NOT NULL DEFAULT false;

UPDATE public.post_comments SET status = CASE WHEN is_approved THEN 'approved' ELSE 'pending' END;

CREATE OR REPLACE FUNCTION public.sync_comment_status()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.status NOT IN ('pending','approved','rejected') THEN
    RAISE EXCEPTION 'invalid status';
  END IF;

  IF TG_OP = 'INSERT' THEN
    IF public.is_staff(auth.uid()) THEN
      NEW.status := 'approved';
      NEW.is_staff_reply := true;
      NEW.moderated_at := now();
      NEW.moderated_by := auth.uid();
    ELSE
      NEW.status := 'pending';
      NEW.is_staff_reply := false;
    END IF;
  ELSIF NEW.status IS DISTINCT FROM OLD.status THEN
    NEW.moderated_at := now();
    NEW.moderated_by := auth.uid();
  END IF;

  NEW.is_approved := (NEW.status = 'approved');
  RETURN NEW;
END; $$;

DROP TRIGGER IF EXISTS post_comments_sync_status ON public.post_comments;
CREATE TRIGGER post_comments_sync_status
BEFORE INSERT OR UPDATE ON public.post_comments
FOR EACH ROW EXECUTE FUNCTION public.sync_comment_status();

CREATE INDEX IF NOT EXISTS post_comments_parent_idx ON public.post_comments(parent_id);
CREATE INDEX IF NOT EXISTS post_comments_status_idx ON public.post_comments(status, created_at DESC);