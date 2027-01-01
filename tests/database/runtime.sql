-- Only the disposable loopback cluster created by verify-database.ps1.
\getenv runtime_password PMV_RUNTIME_PASSWORD
CREATE ROLE pmv_runtime LOGIN PASSWORD :'runtime_password'
  NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT CONNECTION LIMIT 20;
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION replay_account_erasure() FROM PUBLIC;
GRANT USAGE ON SCHEMA public TO pmv_runtime;
GRANT EXECUTE ON FUNCTION discovery_release_available(uuid, integer, uuid, text) TO pmv_runtime;
GRANT SELECT ON account, profile, login_attempt, browser_session, venue_role, favorite,
  category, venue, event, experience_session, layout, unit, scene, validated_release,
  publication, publication_history, eligible_publication, release_rights, asset_grant,
  booking_link, price, availability, discovery_snapshot, referral, simulated_confirmation,
  audit_record, scene_draft, outbox, erasure_tombstone TO pmv_runtime;
GRANT INSERT ON account, profile, login_attempt, browser_session, favorite,
  audit_record, scene_draft, publication_history, publication, outbox, referral,
  erasure_tombstone, simulated_confirmation TO pmv_runtime;
GRANT DELETE ON account, login_attempt, browser_session, favorite TO pmv_runtime;
GRANT UPDATE (locale, reduced_motion) ON profile TO pmv_runtime;
GRANT UPDATE (version) ON publication TO pmv_runtime;
GRANT UPDATE (principal_scope, status) ON referral TO pmv_runtime;
-- PostgreSQL row locks require UPDATE on at least one column.
GRANT UPDATE (token_hash) ON browser_session TO pmv_runtime;
GRANT UPDATE (account_id) ON venue_role TO pmv_runtime;
GRANT UPDATE (id) ON asset_grant, experience_session, booking_link TO pmv_runtime;
-- Keep the grant needed for SELECT ... FOR SHARE/UPDATE, but reject actual
-- runtime UPDATE statements even when their WHERE clause matches no rows.
CREATE FUNCTION reject_runtime_lock_write() RETURNS trigger
LANGUAGE plpgsql SECURITY INVOKER AS $$
BEGIN
  IF current_user = 'pmv_runtime' THEN
    RAISE EXCEPTION 'Lock-only table' USING ERRCODE = 'insufficient_privilege';
  END IF;
  RETURN NULL;
END;
$$;
DO $$
DECLARE target text;
BEGIN
  FOREACH target IN ARRAY ARRAY['browser_session','venue_role','asset_grant','experience_session','booking_link'] LOOP
    EXECUTE format('CREATE TRIGGER lock_only BEFORE UPDATE ON %I FOR EACH STATEMENT EXECUTE FUNCTION reject_runtime_lock_write()', target);
  END LOOP;
END;
$$;
GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO pmv_runtime;
SET ROLE pmv_runtime;
DO $$
DECLARE target record;
BEGIN
  IF has_schema_privilege('public', 'CREATE')
    OR has_function_privilege('replay_account_erasure()', 'EXECUTE')
    OR has_table_privilege('conversion', 'INSERT')
    OR has_table_privilege('price', 'UPDATE')
    OR has_table_privilege('venue_role', 'INSERT')
    OR has_table_privilege('audit_record', 'DELETE')
    OR has_table_privilege('asset_grant', 'INSERT')
    OR has_table_privilege('discovery_snapshot', 'UPDATE')
  THEN RAISE EXCEPTION 'Unexpected runtime privileges'; END IF;
  FOR target IN SELECT * FROM (VALUES
    ('browser_session','token_hash'), ('venue_role','account_id'), ('asset_grant','id'),
    ('experience_session','id'), ('booking_link','id')
  ) AS locks(relation,field) LOOP
    EXECUTE format('SELECT %I FROM %I LIMIT 0 FOR SHARE', target.field, target.relation);
    BEGIN
      EXECUTE format('UPDATE %I SET %I=%I WHERE false', target.relation, target.field, target.field);
      RAISE EXCEPTION 'Lock grant permits writes to %', target.relation;
    EXCEPTION WHEN insufficient_privilege THEN
      IF SQLERRM <> 'Lock-only table' THEN RAISE; END IF;
    END;
  END LOOP;
END $$;
RESET ROLE;
