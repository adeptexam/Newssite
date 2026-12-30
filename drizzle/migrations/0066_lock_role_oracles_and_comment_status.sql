CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  SELECT (_user_id = auth.uid() OR auth.role() IS NULL OR auth.role() = 'service_role' OR public.is_staff(auth.uid()))
    AND EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role);
$function$;

CREATE OR REPLACE FUNCTION public.has_permission(_user_id uuid, _perm text)
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  SELECT (_user_id = auth.uid() OR auth.role() IS NULL OR auth.role() = 'service_role' OR public.is_staff(auth.uid()))
  AND (public.has_role(_user_id, 'superadmin')
  OR EXISTS (SELECT 1 FROM public.user_custom_roles ucr JOIN public.custom_roles cr ON cr.id = ucr.role_id
             WHERE ucr.user_id = _user_id AND cr.permissions && public.perm_aliases(_perm))
  OR EXISTS (SELECT 1 FROM public.role_permissions rp JOIN public.user_roles ur ON ur.role::text = rp.role
             WHERE ur.user_id = _user_id AND rp.permissions && public.perm_aliases(_perm)))
$function$;

CREATE OR REPLACE FUNCTION public.sync_comment_status()
 RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public'
AS $function$ BEGIN
 IF NEW.status NOT IN ('pending','approved','rejected','trash') THEN RAISE EXCEPTION 'invalid status'; END IF;
 IF TG_OP='INSERT' THEN
  NEW.is_staff_reply := auth.uid()=NEW.user_id AND public.is_staff(auth.uid());
  IF auth.uid()=NEW.user_id AND public.is_trusted_operator(auth.uid()) THEN NEW.status := 'approved'; END IF;
  IF NEW.is_staff_reply THEN NEW.moderated_at := now(); NEW.moderated_by := auth.uid(); END IF;
 ELSIF NEW.status IS DISTINCT FROM OLD.status THEN
  IF auth.role() IS NOT NULL AND auth.role() <> 'service_role'
     AND NOT (public.is_staff(auth.uid()) OR public.has_permission(auth.uid(),'comments.edit')) THEN
    NEW.status := OLD.status;
  ELSE
    NEW.moderated_at := now(); NEW.moderated_by := auth.uid();
  END IF;
 END IF;
 IF TG_OP='UPDATE' AND auth.role() IS NOT NULL AND auth.role() <> 'service_role'
    AND NOT (public.is_staff(auth.uid()) OR public.has_permission(auth.uid(),'comments.edit')) THEN
   NEW.tone := OLD.tone; NEW.is_staff_reply := OLD.is_staff_reply;
 END IF;
 NEW.is_approved := NEW.status='approved'; RETURN NEW;
END $function$;