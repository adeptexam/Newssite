ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS phone text;

CREATE TABLE public.user_account_status (
  user_id uuid PRIMARY KEY,
  status text NOT NULL DEFAULT 'active',
  updated_by uuid,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.user_account_status TO authenticated;
GRANT ALL ON public.user_account_status TO service_role;
ALTER TABLE public.user_account_status ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read account status" ON public.user_account_status
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'superadmin'));