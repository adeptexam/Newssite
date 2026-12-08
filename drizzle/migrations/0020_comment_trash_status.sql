CREATE OR REPLACE FUNCTION public.sync_comment_status()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.status NOT IN ('pending','approved','rejected','trash') THEN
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