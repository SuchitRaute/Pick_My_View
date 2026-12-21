BEGIN;

CREATE TABLE account (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  issuer text NOT NULL,
  subject text NOT NULL,
  UNIQUE (issuer, subject)
);
CREATE TABLE profile (
  account_id uuid PRIMARY KEY REFERENCES account ON DELETE CASCADE,
  locale text NOT NULL DEFAULT 'en-IN',
  reduced_motion boolean NOT NULL DEFAULT false
);
CREATE TABLE login_attempt (
  state_hash bytea PRIMARY KEY,
  browser_hash bytea NOT NULL,
  verifier text NOT NULL,
  nonce text NOT NULL,
  expires_at timestamptz NOT NULL
);
CREATE INDEX login_attempt_expiry ON login_attempt(expires_at);
CREATE TABLE browser_session (
  token_hash bytea PRIMARY KEY,
  account_id uuid REFERENCES account ON DELETE CASCADE,
  csrf_hash bytea NOT NULL,
  expires_at timestamptz NOT NULL,
  mfa boolean NOT NULL DEFAULT false
);
CREATE INDEX browser_session_account ON browser_session(account_id);
CREATE INDEX browser_session_expiry ON browser_session(expires_at);

CREATE TABLE domain (
  id text PRIMARY KEY CHECK (id IN ('sports','movies','entertainment','railways','buses','airlines','cruises')),
  label text NOT NULL
);
INSERT INTO domain VALUES ('sports','Cricket'),('movies','Movies'),('entertainment','Entertainment'),('railways','Railways'),('buses','Buses'),('airlines','Airlines'),('cruises','Cruises & Yachts');
CREATE TABLE category (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  domain_id text NOT NULL REFERENCES domain,
  label text NOT NULL,
  UNIQUE(domain_id,label)
);
CREATE TABLE venue (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  city text NOT NULL,
  time_zone text NOT NULL
);
CREATE FUNCTION check_time_zone() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_timezone_names WHERE name = NEW.time_zone) THEN
    RAISE EXCEPTION 'Unknown time zone' USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER validate_time_zone BEFORE INSERT OR UPDATE OF time_zone ON venue
FOR EACH ROW EXECUTE FUNCTION check_time_zone();
CREATE TABLE venue_role (
  account_id uuid NOT NULL REFERENCES account ON DELETE CASCADE,
  venue_id uuid NOT NULL REFERENCES venue,
  role text NOT NULL CHECK (role IN ('editor','reviewer')),
  PRIMARY KEY(account_id,venue_id,role)
);
CREATE TABLE event (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid NOT NULL REFERENCES category,
  title text NOT NULL
);
CREATE TABLE experience_session (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES event,
  venue_id uuid NOT NULL REFERENCES venue,
  starts_at timestamptz NOT NULL,
  UNIQUE(id,venue_id)
);
CREATE INDEX session_event_start ON experience_session(event_id,starts_at,id);
CREATE TABLE favorite (
  account_id uuid NOT NULL REFERENCES account ON DELETE CASCADE,
  session_id uuid NOT NULL REFERENCES experience_session,
  PRIMARY KEY(account_id,session_id)
);
CREATE TABLE layout (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  venue_id uuid NOT NULL REFERENCES venue,
  revision integer NOT NULL CHECK (revision > 0),
  UNIQUE(venue_id,id),
  UNIQUE(venue_id,revision)
);
CREATE TABLE section (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  layout_id uuid NOT NULL REFERENCES layout,
  code text NOT NULL,
  UNIQUE(layout_id,id),
  UNIQUE(layout_id,code)
);
CREATE TABLE unit (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  layout_id uuid NOT NULL,
  section_id uuid NOT NULL,
  kind text NOT NULL CHECK (kind IN ('seat','berth','cabin','zone')),
  label text NOT NULL,
  FOREIGN KEY(layout_id,section_id) REFERENCES section(layout_id,id),
  UNIQUE(layout_id,id),
  UNIQUE(section_id,label)
);
CREATE TABLE scene (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  layout_id uuid NOT NULL REFERENCES layout,
  manifest_hash text NOT NULL UNIQUE CHECK (manifest_hash ~ '^[a-f0-9]{64}$'),
  submitter_id uuid REFERENCES account ON DELETE SET NULL,
  UNIQUE(layout_id,id)
);
CREATE TABLE anchor (
  layout_id uuid NOT NULL,
  scene_id uuid NOT NULL,
  unit_id uuid NOT NULL,
  posture text NOT NULL,
  x double precision NOT NULL, y double precision NOT NULL, z double precision NOT NULL,
  qx double precision NOT NULL, qy double precision NOT NULL, qz double precision NOT NULL, qw double precision NOT NULL,
  fov double precision NOT NULL CHECK (fov > 0 AND fov < 180),
  CHECK (abs(x) < 'Infinity' AND abs(y) < 'Infinity' AND abs(z) < 'Infinity'),
  CHECK (abs(qx*qx + qy*qy + qz*qz + qw*qw - 1) < 0.000001),
  PRIMARY KEY(scene_id,unit_id,posture),
  FOREIGN KEY(layout_id,scene_id) REFERENCES scene(layout_id,id),
  FOREIGN KEY(layout_id,unit_id) REFERENCES unit(layout_id,id)
);
CREATE TABLE publication_history (
  session_id uuid NOT NULL,
  venue_id uuid NOT NULL,
  layout_id uuid NOT NULL,
  scene_id uuid NOT NULL,
  version integer NOT NULL CHECK (version > 0),
  state text NOT NULL CHECK (state IN ('active','withdrawn')),
  PRIMARY KEY(session_id,version),
  UNIQUE(session_id,version,layout_id),
  FOREIGN KEY(session_id,venue_id) REFERENCES experience_session(id,venue_id),
  FOREIGN KEY(venue_id,layout_id) REFERENCES layout(venue_id,id),
  FOREIGN KEY(layout_id,scene_id) REFERENCES scene(layout_id,id)
);
CREATE TABLE publication (
  session_id uuid PRIMARY KEY,
  version integer NOT NULL,
  UNIQUE(session_id,version),
  FOREIGN KEY(session_id,version) REFERENCES publication_history
);
CREATE FUNCTION reject_revision_change() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'Immutable revision' USING ERRCODE = '23514';
END $$;
CREATE TRIGGER immutable_layout BEFORE UPDATE OR DELETE ON layout FOR EACH ROW EXECUTE FUNCTION reject_revision_change();
CREATE TRIGGER immutable_history BEFORE UPDATE OR DELETE ON publication_history FOR EACH ROW EXECUTE FUNCTION reject_revision_change();

CREATE TABLE audit_record (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid REFERENCES account ON DELETE SET NULL,
  venue_id uuid REFERENCES venue,
  action text NOT NULL,
  outcome text NOT NULL CHECK (outcome IN ('allowed','denied')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE outbox (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type text NOT NULL,
  session_id uuid NOT NULL,
  version integer NOT NULL,
  delivered_at timestamptz,
  FOREIGN KEY(session_id,version) REFERENCES publication_history
);
CREATE INDEX outbox_pending ON outbox(session_id,version) WHERE delivered_at IS NULL;
COMMIT;
