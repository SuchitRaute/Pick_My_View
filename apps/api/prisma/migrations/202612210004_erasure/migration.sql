BEGIN;
-- A restore operator imports tombstones created after the backup before
-- enabling application traffic. No identity-provider subject is retained here.
CREATE TABLE erasure_tombstone (
  account_id uuid PRIMARY KEY,
  erased_at timestamptz NOT NULL DEFAULT now()
);
CREATE FUNCTION replay_account_erasure() RETURNS bigint LANGUAGE sql AS $$
  WITH removed AS (
    DELETE FROM account USING erasure_tombstone t WHERE account.id=t.account_id
    RETURNING account.id
  ) SELECT count(*) FROM removed
$$;
COMMIT;
