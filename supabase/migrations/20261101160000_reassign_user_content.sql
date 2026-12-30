CREATE OR REPLACE FUNCTION public.reassign_user_content(_from uuid, _to uuid, _name text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE p int; m int;
BEGIN
  UPDATE posts SET author_id = _to, author_name = _name WHERE author_id = _from;
  GET DIAGNOSTICS p = ROW_COUNT;
  UPDATE media_assets SET uploaded_by = _to WHERE uploaded_by = _from;
  GET DIAGNOSTICS m = ROW_COUNT;
  RETURN jsonb_build_object('posts', p, 'media', m);
END $$;
REVOKE ALL ON FUNCTION public.reassign_user_content(uuid, uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reassign_user_content(uuid, uuid, text) TO service_role;
