-- Disposable PostgreSQL only. Emulate host roles and broad auto-grants.
\set ON_ERROR_STOP on
DO $$
BEGIN
  IF current_database() <> 'pmv_source' OR current_user <> 'pmv_fixture'
     OR inet_server_addr() IS DISTINCT FROM '127.0.0.1'::inet THEN
    RAISE EXCEPTION 'Disposable role test only';
  END IF;
END $$;
CREATE ROLE anon NOLOGIN;
CREATE ROLE authenticated NOLOGIN;
CREATE ROLE service_role NOLOGIN;
CREATE ROLE pmv_runtime LOGIN NOINHERIT CONNECTION LIMIT 5;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated, service_role;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO anon, authenticated, service_role;
\ir ../../infrastructure/supabase/demo-runtime.sql

BEGIN;
DO $$
DECLARE r text;
BEGIN
  FOREACH r IN ARRAY ARRAY['anon','authenticated','service_role'] LOOP
    IF EXISTS (SELECT FROM pg_class c WHERE c.relnamespace = 'public'::regnamespace
       AND c.relkind IN ('r','v')
       AND has_table_privilege(r,c.oid,'SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER'))
       OR has_function_privilege(r,'discovery_release_available(uuid,integer,uuid,text)','EXECUTE')
       OR has_function_privilege(r,'replay_account_erasure()','EXECUTE') THEN
      RAISE EXCEPTION 'Unintended access through %', r;
    END IF;
  END LOOP;
END $$;

SET LOCAL ROLE pmv_runtime;
DO $$
DECLARE t record; member_id uuid;
BEGIN
  IF has_schema_privilege('public','CREATE')
     OR has_function_privilege('replay_account_erasure()','EXECUTE')
     OR has_table_privilege('price','UPDATE')
     OR has_table_privilege('availability','UPDATE')
     OR has_table_privilege('venue_role','SELECT,INSERT')
     OR has_table_privilege('conversion','INSERT')
     OR has_table_privilege('publication','INSERT,UPDATE')
     OR has_table_privilege('simulated_confirmation','INSERT')
     OR has_table_privilege('scene_draft','INSERT')
     OR has_table_privilege('discovery_snapshot','UPDATE')
     OR has_table_privilege('_prisma_migrations','SELECT') THEN
    RAISE EXCEPTION 'Excessive demonstration privileges';
  END IF;
  PERFORM 1 FROM discovery_snapshot LIMIT 1;
  IF discovery_release_available(gen_random_uuid(), 1, NULL, 'https://demo.invalid') THEN
    RAISE EXCEPTION 'Unexpected release';
  END IF;
  FOR t IN SELECT * FROM (VALUES
    ('browser_session','token_hash'), ('asset_grant','id'),
    ('experience_session','id'), ('booking_link','id')
  ) AS locks(relation,field) LOOP
    EXECUTE format('SELECT %I FROM %I LIMIT 0 FOR SHARE', t.field, t.relation);
    BEGIN
      EXECUTE format('UPDATE %I SET %I=%I WHERE false', t.relation, t.field, t.field);
      RAISE EXCEPTION 'Lock grant permits writes';
    EXCEPTION WHEN insufficient_privilege THEN
      IF SQLERRM <> 'Lock-only table' THEN RAISE; END IF;
    END;
  END LOOP;
  INSERT INTO account(issuer,subject) VALUES ('fixture','staging-role') RETURNING id INTO member_id;
  INSERT INTO profile(account_id) VALUES (member_id);
  UPDATE profile SET locale='hi-IN' WHERE account_id=member_id;
  INSERT INTO browser_session(token_hash,account_id,csrf_hash,expires_at)
    SELECT sha256(uuid_send(gen_random_uuid())), member_id, sha256(uuid_send(gen_random_uuid())), now()+interval '1 hour'
    FROM generate_series(1,2);
  INSERT INTO erasure_tombstone(account_id) VALUES (member_id);
  DELETE FROM account WHERE id=member_id;
  IF EXISTS (SELECT FROM browser_session WHERE account_id=member_id)
     OR EXISTS (SELECT FROM profile WHERE account_id=member_id)
     OR NOT EXISTS (SELECT FROM erasure_tombstone WHERE account_id=member_id) THEN
    RAISE EXCEPTION 'Incomplete deletion';
  END IF;
END $$;
ROLLBACK;
