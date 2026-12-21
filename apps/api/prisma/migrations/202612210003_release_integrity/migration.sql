BEGIN;
CREATE VIEW scene_lineage AS
WITH RECURSIVE members(scene_id, asset_id) AS (
  SELECT scene_id, asset_id FROM scene_asset
  UNION
  SELECT m.scene_id,e.source_id FROM members m JOIN derivative_edge e ON e.derived_id=m.asset_id
) SELECT scene_id,asset_id FROM members;

CREATE FUNCTION protect_validated_membership() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_TABLE_NAME = 'scene_asset' THEN
    IF EXISTS (SELECT 1 FROM validated_release WHERE scene_id=NEW.scene_id) THEN
      RAISE EXCEPTION 'Validated scene is immutable' USING ERRCODE='23514';
    END IF;
  ELSE
    IF EXISTS (SELECT 1 FROM scene_lineage m JOIN validated_release r USING(scene_id) WHERE m.asset_id=NEW.derived_id) THEN
      RAISE EXCEPTION 'Validated lineage is immutable' USING ERRCODE='23514';
    END IF;
    IF EXISTS (WITH RECURSIVE chain(id) AS (
      SELECT NEW.source_id UNION SELECT e.source_id FROM chain c JOIN derivative_edge e ON e.derived_id=c.id
    ) SELECT 1 FROM chain WHERE id=NEW.derived_id) THEN
      RAISE EXCEPTION 'Cyclic asset lineage' USING ERRCODE='23514';
    END IF;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER freeze_scene_membership BEFORE INSERT ON scene_asset FOR EACH ROW EXECUTE FUNCTION protect_validated_membership();
CREATE TRIGGER freeze_asset_lineage BEFORE INSERT ON derivative_edge FOR EACH ROW EXECUTE FUNCTION protect_validated_membership();
CREATE TRIGGER immutable_assets BEFORE UPDATE OR DELETE ON asset FOR EACH ROW EXECUTE FUNCTION reject_revision_change();
CREATE TRIGGER immutable_edges BEFORE UPDATE OR DELETE ON derivative_edge FOR EACH ROW EXECUTE FUNCTION reject_revision_change();
CREATE TRIGGER immutable_members BEFORE UPDATE OR DELETE ON scene_asset FOR EACH ROW EXECUTE FUNCTION reject_revision_change();
CREATE TRIGGER immutable_validation BEFORE UPDATE OR DELETE ON validated_release FOR EACH ROW EXECUTE FUNCTION reject_revision_change();

CREATE FUNCTION protect_validated_geometry() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
  old_layout uuid;
  new_layout uuid;
BEGIN
  IF TG_OP <> 'INSERT' THEN old_layout := OLD.layout_id; END IF;
  IF TG_OP <> 'DELETE' THEN new_layout := NEW.layout_id; END IF;
  IF EXISTS (SELECT 1 FROM scene s JOIN validated_release v ON s.id=v.scene_id
             WHERE s.layout_id IN (old_layout,new_layout)) THEN
    RAISE EXCEPTION 'Validated layout is immutable' USING ERRCODE='23514';
  END IF;
  IF TG_OP='DELETE' THEN RETURN OLD; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER freeze_section BEFORE INSERT OR UPDATE OR DELETE ON section FOR EACH ROW EXECUTE FUNCTION protect_validated_geometry();
CREATE TRIGGER freeze_unit BEFORE INSERT OR UPDATE OR DELETE ON unit FOR EACH ROW EXECUTE FUNCTION protect_validated_geometry();
CREATE TRIGGER freeze_anchor BEFORE INSERT OR UPDATE OR DELETE ON anchor FOR EACH ROW EXECUTE FUNCTION protect_validated_geometry();
CREATE TRIGGER freeze_scene BEFORE UPDATE OF layout_id,manifest_hash OR DELETE ON scene FOR EACH ROW EXECUTE FUNCTION protect_validated_geometry();

CREATE VIEW release_rights AS
SELECT DISTINCT m.scene_id,g.id grant_id,g.venue_id,g.withdrawn_at,g.expires_at
FROM scene_lineage m JOIN asset a ON a.id=m.asset_id JOIN asset_grant g ON g.id=a.grant_id;

CREATE TABLE scene_draft (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  venue_id uuid NOT NULL REFERENCES venue,
  editor_id uuid REFERENCES account ON DELETE SET NULL,
  label text NOT NULL CHECK(length(label) BETWEEN 1 AND 120),
  version integer NOT NULL DEFAULT 1 CHECK(version > 0)
);
COMMIT;
