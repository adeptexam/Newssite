REVOKE ALL ON FUNCTION public.publish_due_posts() FROM anon, authenticated, public;
REVOKE ALL ON FUNCTION public.handle_new_user() FROM anon, authenticated, public;
REVOKE ALL ON FUNCTION public.sync_comment_status() FROM anon, authenticated, public;
GRANT EXECUTE ON FUNCTION public.publish_due_posts() TO service_role;