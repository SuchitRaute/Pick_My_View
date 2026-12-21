BEGIN;
-- Keep the synthetic receipt while dropping the erased member's correlation key.
CREATE FUNCTION unlink_member_referrals() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  UPDATE referral SET principal_scope = gen_random_uuid() WHERE principal_scope = OLD.id;
  RETURN OLD;
END $$;
CREATE TRIGGER unlink_referrals_before_erasure BEFORE DELETE ON account
  FOR EACH ROW EXECUTE FUNCTION unlink_member_referrals();
-- Apply the same policy to accounts erased before this migration.
UPDATE referral SET principal_scope = gen_random_uuid()
WHERE principal_scope IN (SELECT account_id FROM erasure_tombstone);
COMMIT;
