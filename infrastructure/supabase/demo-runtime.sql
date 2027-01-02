-- One-time initialization on a NEW dedicated demo project, after migration nine.
-- Use psql -X -v ON_ERROR_STOP=1 as migration owner. Disable the Data API
-- and automatic grants first. Create the separate login in the secret store.
BEGIN;
SET LOCAL search_path = pg_catalog, public;
SET LOCAL lock_timeout = '3s';
SET LOCAL statement_timeout = '15s';

DO $$
BEGIN
  IF (SELECT count(*) FROM public._prisma_migrations
      WHERE finished_at IS NOT NULL AND rolled_back_at IS NULL) <> 9
     OR NOT EXISTS (SELECT FROM public._prisma_migrations
         WHERE migration_name = '202701010001_discovery_release'
           AND finished_at IS NOT NULL AND rolled_back_at IS NULL)
     OR EXISTS (SELECT FROM public._prisma_migrations
         WHERE finished_at IS NULL AND rolled_back_at IS NULL)
     OR EXISTS (SELECT FROM public.account)
     OR EXISTS (SELECT FROM public.discovery_snapshot) THEN
    RAISE EXCEPTION 'Expected an empty, migrated PickMyView demonstration';
  END IF;
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'pmv_runtime'
       AND rolcanlogin AND NOT rolinherit AND NOT rolsuper AND NOT rolbypassrls
       AND NOT rolcreatedb AND NOT rolcreaterole AND NOT rolreplication
       AND rolconnlimit BETWEEN 1 AND 5)
     OR EXISTS (SELECT FROM pg_auth_members WHERE member = 'pmv_runtime'::regrole)
     OR has_schema_privilege('pmv_runtime','public','CREATE')
     OR has_database_privilege('pmv_runtime',current_database(),'CREATE') THEN
    RAISE EXCEPTION 'Expected restricted runtime login with at most five connections';
  END IF;
  IF EXISTS (SELECT FROM pg_class c WHERE relnamespace = 'public'::regnamespace
             AND relkind IN ('r','p','v','m','f') AND (has_any_column_privilege(
             'pmv_runtime',c.oid,'SELECT,INSERT,UPDATE,REFERENCES')
             OR has_table_privilege('pmv_runtime',c.oid,'DELETE,TRUNCATE,TRIGGER'))) THEN
    RAISE EXCEPTION 'Expected fresh login without existing grants';
  END IF;
END $$;

-- Never change privileges on provider-managed tables or schemas.
DO $$
DECLARE obj text;
BEGIN
  FOREACH obj IN ARRAY ARRAY[
    '_prisma_migrations','account','profile','login_attempt','browser_session',
    'domain','category','venue','venue_role','event','experience_session','favorite',
    'layout','section','unit','scene','anchor','publication_history','publication',
    'audit_record','outbox','asset_grant','asset','derivative_edge','scene_asset',
    'validated_release','provider','booking_link','price','availability','referral',
    'conversion','eligible_publication','scene_lineage','release_rights','scene_draft',
    'erasure_tombstone','discovery_snapshot','simulated_confirmation'
  ] LOOP
    EXECUTE format('REVOKE ALL ON TABLE public.%I FROM PUBLIC, anon, authenticated, service_role', obj);
  END LOOP;
END $$;
REVOKE EXECUTE ON FUNCTION public.replay_account_erasure(),
  public.discovery_release_available(uuid,integer,uuid,text)
  FROM PUBLIC, anon, authenticated, service_role;
GRANT USAGE ON SCHEMA public TO pmv_runtime;
GRANT EXECUTE ON FUNCTION public.discovery_release_available(uuid,integer,uuid,text) TO pmv_runtime;
GRANT SELECT ON public.account, public.profile, public.login_attempt, public.browser_session,
  public.favorite, public.category, public.venue, public.event, public.experience_session,
  public.unit, public.publication, public.publication_history, public.eligible_publication,
  public.release_rights, public.asset_grant, public.booking_link, public.price,
  public.availability, public.discovery_snapshot, public.referral, public.erasure_tombstone
  TO pmv_runtime;
GRANT INSERT ON public.account, public.profile, public.login_attempt, public.browser_session,
  public.favorite, public.referral, public.erasure_tombstone TO pmv_runtime;
GRANT DELETE ON public.account, public.login_attempt, public.browser_session, public.favorite TO pmv_runtime;
GRANT UPDATE (locale, reduced_motion) ON public.profile TO pmv_runtime;
GRANT UPDATE (principal_scope, status) ON public.referral TO pmv_runtime;

-- The four public request paths using row locks need a column grant.
-- A statement trigger denies even empty UPDATE statements for the runtime.
GRANT UPDATE (token_hash) ON public.browser_session TO pmv_runtime;
GRANT UPDATE (id) ON public.asset_grant, public.experience_session, public.booking_link TO pmv_runtime;
CREATE FUNCTION public.reject_demo_lock_write() RETURNS trigger
LANGUAGE plpgsql SECURITY INVOKER SET search_path = pg_catalog AS $$
BEGIN
  IF current_user = 'pmv_runtime' THEN
    RAISE EXCEPTION 'Lock-only table' USING ERRCODE = 'insufficient_privilege';
  END IF;
  RETURN NULL;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.reject_demo_lock_write() FROM PUBLIC, anon, authenticated, service_role;
DO $$
DECLARE obj text;
BEGIN
  FOREACH obj IN ARRAY ARRAY['browser_session','asset_grant','experience_session','booking_link'] LOOP
    EXECUTE format('CREATE TRIGGER demo_lock_only BEFORE UPDATE ON public.%I
                    FOR EACH STATEMENT EXECUTE FUNCTION public.reject_demo_lock_write()', obj);
  END LOOP;
END $$;
COMMIT;
