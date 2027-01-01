-- The scale harness creates these records only in a fresh disposable cluster.
BEGIN;
CREATE TEMP TABLE sample AS
 SELECT d.venue_id, d.grant_id, s.event_id, d.href FROM discovery_snapshot d
 JOIN experience_session s ON d.session_id=s.id WHERE d.href LIKE '/movies/%' LIMIT 1;
WITH batch AS (
 INSERT INTO experience_session(event_id,venue_id,starts_at)
 SELECT event_id,venue_id,now()+n*interval '1 minute' FROM sample CROSS JOIN generate_series(1,10000) n
 RETURNING id,starts_at
), numbered AS (SELECT id,lpad(row_number() OVER (ORDER BY starts_at)::text,5,'0') n FROM batch)
INSERT INTO discovery_snapshot(session_id,venue_id,grant_id,fixture_key,href,terms,tags,amount_inr,destination,expires_at)
 SELECT id,venue_id,grant_id,'load'||n,href,'screening'||n,ARRAY['fixture'],500,'',now()+interval '1 day'
 FROM numbered CROSS JOIN sample;
WITH hall AS (
 INSERT INTO layout(venue_id,revision) SELECT venue_id,100 FROM sample RETURNING id
), block AS (
 INSERT INTO section(layout_id,code) SELECT id,'load' FROM hall RETURNING id,layout_id
)
INSERT INTO unit(layout_id,section_id,kind,label)
 SELECT layout_id,id,'seat','S'||n FROM block CROSS JOIN generate_series(1,100000) n;
COMMIT;
ANALYZE discovery_snapshot;
ANALYZE experience_session;
ANALYZE unit;
