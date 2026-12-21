-- Run against a migrated disposable database. All fixture writes roll back.
BEGIN;
DO $$
DECLARE
  first_venue uuid; second_venue uuid; layout_key uuid; other_revision uuid;
  event_key uuid; session_key uuid; category_key uuid; section_key uuid;
  unit_key uuid; scene_key uuid;
BEGIN
  IF (SELECT count(*) FROM domain) <> 7 OR
     (SELECT label FROM domain WHERE id = 'sports') IS DISTINCT FROM 'Cricket' THEN
    RAISE EXCEPTION 'Invalid domain seeds';
  END IF;
  BEGIN
    INSERT INTO domain VALUES ('other','Other');
    RAISE EXCEPTION 'Scope freeze failed';
  EXCEPTION WHEN check_violation THEN NULL;
  END;
  INSERT INTO venue(name,city,time_zone) VALUES ('Fixture A','Mumbai','Asia/Kolkata') RETURNING id INTO first_venue;
  INSERT INTO venue(name,city,time_zone) VALUES ('Fixture B','Mumbai','Asia/Kolkata') RETURNING id INTO second_venue;
  BEGIN
    INSERT INTO venue(name,city,time_zone) VALUES ('Fixture','Mumbai','Invalid/Zone');
    RAISE EXCEPTION 'Invalid time zone accepted';
  EXCEPTION WHEN check_violation THEN NULL;
  END;
  INSERT INTO layout(venue_id,revision) VALUES (first_venue,1) RETURNING id INTO layout_key;
  INSERT INTO layout(venue_id,revision) VALUES (second_venue,1) RETURNING id INTO other_revision;
  INSERT INTO category(domain_id,label) VALUES ('sports','Cricket fixture') RETURNING id INTO category_key;
  INSERT INTO event(category_id,title) VALUES (category_key,'Fixture') RETURNING id INTO event_key;
  INSERT INTO experience_session(event_id,venue_id,starts_at) VALUES (event_key,first_venue,now()) RETURNING id INTO session_key;
  INSERT INTO section(layout_id,code) VALUES (layout_key,'A') RETURNING id INTO section_key;
  INSERT INTO unit(layout_id,section_id,kind,label) VALUES (layout_key,section_key,'seat','A1') RETURNING id INTO unit_key;
  BEGIN
    INSERT INTO unit(layout_id,section_id,kind,label) VALUES (other_revision,section_key,'seat','A2');
    RAISE EXCEPTION 'Mixed revision allowed';
  EXCEPTION WHEN foreign_key_violation THEN NULL;
  END;
  INSERT INTO scene(layout_id,manifest_hash) VALUES (layout_key,repeat('a',64)) RETURNING id INTO scene_key;
  INSERT INTO anchor VALUES (layout_key,scene_key,unit_key,'seated',0,1,0,0,0,0,1,70);
  BEGIN
    UPDATE anchor SET fov = 'NaN' WHERE scene_id = scene_key;
    RAISE EXCEPTION 'Nonfinite lens accepted';
  EXCEPTION WHEN check_violation THEN NULL;
  END;
  BEGIN
    UPDATE anchor SET x = 'Infinity' WHERE scene_id = scene_key;
    RAISE EXCEPTION 'Nonfinite anchor accepted';
  EXCEPTION WHEN check_violation THEN NULL;
  END;
  BEGIN
    UPDATE layout SET revision = 2 WHERE id = layout_key;
    RAISE EXCEPTION 'Revision changed';
  EXCEPTION WHEN check_violation THEN NULL;
  END;
  BEGIN
    INSERT INTO publication_history VALUES (session_key,second_venue,layout_key,scene_key,1,'active');
    RAISE EXCEPTION 'Cross-venue publication allowed';
  EXCEPTION WHEN foreign_key_violation THEN NULL;
  END;
  INSERT INTO publication_history VALUES (session_key,first_venue,layout_key,scene_key,1,'active');
  INSERT INTO publication VALUES (session_key,1);
  BEGIN
    UPDATE publication SET version = 2 WHERE session_id = session_key;
    RAISE EXCEPTION 'Pointer lacking history accepted';
  EXCEPTION WHEN foreign_key_violation THEN NULL;
  END;
END $$;
ROLLBACK;
