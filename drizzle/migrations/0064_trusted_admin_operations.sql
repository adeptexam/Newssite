CREATE OR REPLACE FUNCTION public.is_trusted_operator(_user_id uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT _user_id IS NOT NULL AND (public.has_role(_user_id,'admin') OR public.has_role(_user_id,'superadmin')); $$;
REVOKE ALL ON FUNCTION public.is_trusted_operator(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.is_trusted_operator(uuid) TO authenticated,service_role;
DO $ddl$ DECLARE definition text; BEGIN
 SELECT pg_get_functiondef('public.hit_rate_limit(text,integer,integer)'::regprocedure) INTO definition;
 definition := replace(definition, 'BEGIN', 'BEGIN
 IF public.is_trusted_operator(auth.uid()) AND _bucket IN (''seo:''||auth.uid()::text,''cvote:''||auth.uid()::text,''reader-feeling:''||auth.uid()::text) THEN RETURN true; END IF;');
 EXECUTE definition;
 SELECT pg_get_functiondef('public.comment_guard()'::regprocedure) INTO definition;
 definition := replace(definition, 'BEGIN', 'BEGIN
 IF auth.uid() = NEW.user_id AND public.is_trusted_operator(auth.uid()) THEN NEW.status := ''approved''; NEW.is_approved := true; NEW.is_staff_reply := true; RETURN NEW; END IF;');
 EXECUTE definition;
END $ddl$;
CREATE OR REPLACE FUNCTION public.sync_comment_status() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ BEGIN
 IF NEW.status NOT IN ('pending','approved','rejected','trash') THEN RAISE EXCEPTION 'invalid status'; END IF;
 IF TG_OP='INSERT' THEN
  NEW.is_staff_reply := auth.uid()=NEW.user_id AND public.is_staff(auth.uid());
  IF auth.uid()=NEW.user_id AND public.is_trusted_operator(auth.uid()) THEN NEW.status := 'approved'; END IF;
  IF NEW.is_staff_reply THEN NEW.moderated_at := now(); NEW.moderated_by := auth.uid(); END IF;
 ELSIF NEW.status IS DISTINCT FROM OLD.status THEN NEW.moderated_at := now(); NEW.moderated_by := auth.uid(); END IF;
 NEW.is_approved := NEW.status='approved'; RETURN NEW;
END $$;
CREATE OR REPLACE FUNCTION public.import_publisher_owner() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE publisher uuid; publisher_name text; BEGIN
 IF auth.uid() IS NULL AND auth.role()='service_role' AND NEW.source_url IS NOT NULL THEN
  SELECT r.user_id,p.full_name INTO publisher,publisher_name FROM public.user_roles r JOIN public.profiles p ON p.id=r.user_id WHERE r.role='superadmin' ORDER BY r.created_at LIMIT 1;
  IF publisher IS NULL THEN RAISE EXCEPTION 'Publisher Super Admin required'; END IF;
  NEW.author_id:=publisher; NEW.author_name:=coalesce(nullif(publisher_name,''),'RONB Update');
 END IF; RETURN NEW;
END $$;
CREATE TRIGGER imported_posts_publisher_owner BEFORE INSERT OR UPDATE OF author_id,author_name ON public.posts FOR EACH ROW EXECUTE FUNCTION public.import_publisher_owner();
CREATE OR REPLACE FUNCTION public.resume_trusted_news_import() RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE pause jsonb; BEGIN
 SELECT value::jsonb INTO pause FROM public.site_settings WHERE key='news_import_ai_pause';
 IF pause IS NOT NULL AND coalesce(pause->>'code','') NOT IN ('payment_required','rate_limit_exceeded') AND NOT (pause ? 'until') THEN RAISE EXCEPTION 'Restore provider access or review safety refusal before resuming'; END IF;
 DELETE FROM public.site_settings WHERE key='news_import_ai_pause';
 PERFORM cron.alter_job(2, active:=true);
END $$;
REVOKE ALL ON FUNCTION public.resume_trusted_news_import() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.resume_trusted_news_import() TO service_role;