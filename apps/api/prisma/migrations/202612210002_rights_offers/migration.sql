BEGIN;
CREATE TABLE asset_grant (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  venue_id uuid NOT NULL REFERENCES venue,
  expires_at timestamptz NOT NULL,
  withdrawn_at timestamptz,
  UNIQUE(venue_id,id)
);
CREATE TABLE asset (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  venue_id uuid NOT NULL,
  grant_id uuid NOT NULL,
  content_hash text NOT NULL CHECK(content_hash ~ '^[a-f0-9]{64}$'),
  UNIQUE(venue_id,id),
  FOREIGN KEY(venue_id,grant_id) REFERENCES asset_grant(venue_id,id)
);
CREATE TABLE derivative_edge (
  venue_id uuid NOT NULL,
  derived_id uuid NOT NULL,
  source_id uuid NOT NULL,
  PRIMARY KEY(derived_id,source_id),
  CHECK(derived_id <> source_id),
  FOREIGN KEY(venue_id,derived_id) REFERENCES asset(venue_id,id),
  FOREIGN KEY(venue_id,source_id) REFERENCES asset(venue_id,id)
);
CREATE TABLE scene_asset (
  scene_id uuid NOT NULL REFERENCES scene,
  asset_id uuid NOT NULL REFERENCES asset,
  PRIMARY KEY(scene_id,asset_id)
);
-- Only trusted staging tooling may create this row after checking the manifest
-- bytes, complete transitive source graph and anchor coverage.
CREATE TABLE validated_release (
  scene_id uuid PRIMARY KEY REFERENCES scene,
  manifest_hash text NOT NULL CHECK(manifest_hash ~ '^[a-f0-9]{64}$'),
  validated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE provider (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  label text NOT NULL
);
CREATE TABLE booking_link (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id uuid NOT NULL REFERENCES provider,
  session_id uuid NOT NULL,
  version integer NOT NULL,
  layout_id uuid NOT NULL,
  permitted_origin text NOT NULL,
  permitted_path text NOT NULL,
  expires_at timestamptz NOT NULL,
  withdrawn_at timestamptz,
  source text NOT NULL CHECK(source IN ('demo','verified')),
  UNIQUE(id,provider_id,session_id,version,layout_id),
  FOREIGN KEY(session_id,version,layout_id) REFERENCES publication_history(session_id,version,layout_id)
);
CREATE TABLE price (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  link_id uuid NOT NULL,
  provider_id uuid NOT NULL,
  session_id uuid NOT NULL,
  version integer NOT NULL,
  layout_id uuid NOT NULL,
  unit_id uuid NOT NULL,
  amount_minor bigint NOT NULL CHECK(amount_minor >= 0),
  currency text NOT NULL CHECK(currency ~ '^[A-Z]{3}$'),
  exponent smallint NOT NULL CHECK(exponent BETWEEN 0 AND 4),
  source text NOT NULL,
  demo boolean NOT NULL,
  observed_at timestamptz NOT NULL,
  expires_at timestamptz NOT NULL CHECK(expires_at > observed_at),
  FOREIGN KEY(layout_id,unit_id) REFERENCES unit(layout_id,id),
  FOREIGN KEY(link_id,provider_id,session_id,version,layout_id) REFERENCES booking_link(id,provider_id,session_id,version,layout_id)
);
CREATE INDEX price_latest ON price(link_id,unit_id,observed_at DESC);
CREATE TABLE availability (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  link_id uuid NOT NULL,
  provider_id uuid NOT NULL,
  session_id uuid NOT NULL,
  version integer NOT NULL,
  layout_id uuid NOT NULL,
  unit_id uuid NOT NULL,
  state text NOT NULL CHECK(state IN ('available','unavailable','unknown','rac','waitlist')),
  source text NOT NULL,
  demo boolean NOT NULL,
  observed_at timestamptz NOT NULL,
  expires_at timestamptz NOT NULL CHECK(expires_at > observed_at),
  FOREIGN KEY(layout_id,unit_id) REFERENCES unit(layout_id,id),
  FOREIGN KEY(link_id,provider_id,session_id,version,layout_id) REFERENCES booking_link(id,provider_id,session_id,version,layout_id)
);
CREATE INDEX availability_latest ON availability(link_id,unit_id,observed_at DESC);
CREATE TABLE referral (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  principal_scope uuid NOT NULL,
  request_key uuid NOT NULL,
  body_hash bytea NOT NULL,
  provider_id uuid NOT NULL,
  link_id uuid NOT NULL,
  session_id uuid NOT NULL,
  version integer NOT NULL,
  layout_id uuid NOT NULL,
  unit_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(principal_scope,request_key),
  UNIQUE(provider_id,id),
  FOREIGN KEY(layout_id,unit_id) REFERENCES unit(layout_id,id),
  FOREIGN KEY(link_id,provider_id,session_id,version,layout_id) REFERENCES booking_link(id,provider_id,session_id,version,layout_id)
);
CREATE TABLE conversion (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id uuid NOT NULL,
  external_receipt_id text NOT NULL,
  referral_id uuid NOT NULL UNIQUE,
  UNIQUE(provider_id,referral_id),
  UNIQUE(provider_id,external_receipt_id),
  FOREIGN KEY(provider_id,referral_id) REFERENCES referral(provider_id,id)
);
ALTER TABLE browser_session ADD COLUMN guest_scope uuid NOT NULL DEFAULT gen_random_uuid();
COMMIT;
