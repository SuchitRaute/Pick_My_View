BEGIN;
-- Unversioned listings do not need a publication or offer plan. For released
-- layouts keep every observation in the calling statement's snapshot.
CREATE FUNCTION discovery_release_available(
  target_session uuid, target_version integer, target_link uuid, site_origin text
) RETURNS boolean
LANGUAGE plpgsql STABLE SECURITY INVOKER
SET search_path = pg_catalog, public
AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM eligible_publication
    WHERE session_id = target_session AND version = target_version
  ) THEN
    RETURN false;
  END IF;
  IF target_link IS NULL THEN
    RETURN true;
  END IF;
  RETURN EXISTS (
    SELECT 1 FROM booking_link b
    WHERE b.id = target_link AND b.session_id = target_session AND b.version = target_version
      AND b.withdrawn_at IS NULL AND b.expires_at > statement_timestamp()
      AND b.source = 'demo' AND b.permitted_path = '/booking-demo'
      AND b.permitted_origin = site_origin
      AND EXISTS (
        SELECT 1 FROM unit u
        JOIN LATERAL (
          SELECT demo, observed_at, expires_at FROM price
          WHERE link_id = b.id AND unit_id = u.id ORDER BY observed_at DESC, id DESC LIMIT 1
        ) p ON true
        JOIN LATERAL (
          SELECT state, demo, observed_at, expires_at FROM availability
          WHERE link_id = b.id AND unit_id = u.id ORDER BY observed_at DESC, id DESC LIMIT 1
        ) a ON true
        WHERE u.layout_id = b.layout_id AND p.demo AND a.demo AND a.state = 'available'
          AND greatest(p.observed_at, a.observed_at) <= statement_timestamp()
          AND least(p.expires_at, a.expires_at) > statement_timestamp()
      )
  );
END;
$$;
REVOKE EXECUTE ON FUNCTION discovery_release_available(uuid, integer, uuid, text) FROM PUBLIC;
COMMIT;
