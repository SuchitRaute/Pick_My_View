BEGIN;
CREATE EXTENSION IF NOT EXISTS pg_trgm;
-- A published editorial listing can exist before a venue has a released 3D layout.
CREATE TABLE discovery_snapshot (
 session_id uuid PRIMARY KEY,
 venue_id uuid NOT NULL,
 grant_id uuid NOT NULL,
 fixture_key text NOT NULL UNIQUE,
 href text NOT NULL CHECK (href ~ '^/(cricket|movies|entertainment|railways|buses|airlines|cruises|yachts)/[a-zA-Z0-9/-]+(\?[a-zA-Z0-9%=&+._-]+)?$'),
 terms text NOT NULL,
 tags text[] NOT NULL,
 amount_inr integer CHECK(amount_inr >= 0),
 duration_minutes integer CHECK(duration_minutes > 0),
 destination text NOT NULL,
 accessible boolean,
 listed_at timestamptz NOT NULL DEFAULT now(),
 expires_at timestamptz NOT NULL CHECK(expires_at > listed_at),
 withdrawn_at timestamptz,
 version integer,
 link_id uuid REFERENCES booking_link,
 UNIQUE(session_id,venue_id),
 UNIQUE(session_id,version),
 FOREIGN KEY(session_id,venue_id) REFERENCES experience_session(id,venue_id),
 FOREIGN KEY(venue_id,grant_id) REFERENCES asset_grant(venue_id,id),
 FOREIGN KEY(session_id,version) REFERENCES publication_history(session_id,version),
 CHECK(link_id IS NULL OR version IS NOT NULL)
);
CREATE INDEX discovery_terms ON discovery_snapshot USING gin(terms gin_trgm_ops);
CREATE INDEX discovery_session_start ON experience_session(starts_at,id);
COMMIT;
