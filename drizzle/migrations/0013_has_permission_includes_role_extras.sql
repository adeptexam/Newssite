
CREATE OR REPLACE FUNCTION public.has_permission(_user_id uuid, _perm text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.has_role(_user_id, 'superadmin')
  OR EXISTS (SELECT 1 FROM public.user_custom_roles ucr JOIN public.custom_roles cr ON cr.id = ucr.role_id
             WHERE ucr.user_id = _user_id AND _perm = ANY(cr.permissions))
  OR EXISTS (SELECT 1 FROM public.role_permissions rp JOIN public.user_roles ur ON ur.role::text = rp.role
             WHERE ur.user_id = _user_id AND _perm = ANY(rp.permissions))
$$;
