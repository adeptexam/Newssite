CREATE TABLE public.post_author_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  old_author_id uuid,
  old_author_name text,
  new_author_id uuid,
  new_author_name text,
  changed_by uuid,
  changed_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.post_author_history TO authenticated;
GRANT ALL ON public.post_author_history TO service_role;
ALTER TABLE public.post_author_history ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins view author history" ON public.post_author_history FOR SELECT TO authenticated
USING (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'superadmin'));
CREATE INDEX ON public.post_author_history(post_id, changed_at DESC);

CREATE OR REPLACE FUNCTION public.log_author_change()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.author_id IS DISTINCT FROM OLD.author_id OR NEW.author_name IS DISTINCT FROM OLD.author_name THEN
    INSERT INTO public.post_author_history(post_id, old_author_id, old_author_name, new_author_id, new_author_name, changed_by)
    VALUES (NEW.id, OLD.author_id, OLD.author_name, NEW.author_id, NEW.author_name, auth.uid());
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER trg_log_author_change AFTER UPDATE OF author_id, author_name ON public.posts
FOR EACH ROW EXECUTE FUNCTION public.log_author_change();

CREATE OR REPLACE FUNCTION public.author_profile(_id uuid)
RETURNS TABLE(id uuid, username text, avatar_url text, joined_at timestamptz, role text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT p.id,
    COALESCE(NULLIF(trim(p.full_name),''), split_part(p.email,'@',1)),
    p.avatar_url, p.created_at,
    (SELECT r.role::text FROM public.user_roles r WHERE r.user_id = p.id ORDER BY r.role LIMIT 1)
  FROM public.profiles p WHERE p.id = _id
$$;
GRANT EXECUTE ON FUNCTION public.author_profile(uuid) TO anon, authenticated;