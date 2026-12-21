BEGIN;
CREATE VIEW eligible_publication AS
SELECT h.session_id,h.version,h.venue_id,h.layout_id,h.scene_id,s.manifest_hash
FROM publication p JOIN publication_history h USING(session_id,version)
JOIN scene s ON s.id=h.scene_id
JOIN validated_release v ON v.scene_id=s.id AND v.manifest_hash=s.manifest_hash
WHERE h.state='active' AND EXISTS (SELECT 1 FROM release_rights r WHERE r.scene_id=s.id)
AND NOT EXISTS (SELECT 1 FROM release_rights r WHERE r.scene_id=s.id AND
  (r.withdrawn_at IS NOT NULL OR r.expires_at<=statement_timestamp() OR r.venue_id<>h.venue_id));
ALTER TABLE referral ADD COLUMN status text NOT NULL DEFAULT 'pending'
  CHECK(status IN ('pending','cancelled','simulated'));
ALTER TABLE referral ADD COLUMN expires_at timestamptz NOT NULL;
ALTER TABLE referral ADD COLUMN amount_minor bigint NOT NULL CHECK(amount_minor>=0);
ALTER TABLE referral ADD COLUMN currency text NOT NULL;
ALTER TABLE referral ADD COLUMN exponent smallint NOT NULL CHECK(exponent BETWEEN 0 AND 4);
COMMIT;
