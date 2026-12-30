REVOKE ALL ON TABLE public.reader_feelings FROM anon, PUBLIC;
GRANT SELECT ON TABLE public.reader_feelings TO authenticated;
GRANT ALL ON TABLE public.reader_feelings TO service_role;