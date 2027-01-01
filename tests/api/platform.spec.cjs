const { spawn, fork } = require("node:child_process");
const {
  createHmac,
  createHash,
  randomBytes,
  randomUUID,
} = require("node:crypto");
const { once } = require("node:events");
const { setTimeout: delay } = require("node:timers/promises");
const { Client } = require("pg");

const callbackSecret = randomBytes(32).toString("hex"),
  providerId = randomUUID();
const origin = "https://localhost:15443";
const port = process.env.PICKMYVIEW_TEST_API_PORT ?? "15441";
const base = "http://127.0.0.1:" + port + "/v1";
let issuerProcess, authOrigin;
const db = new Client({ connectionString: process.env.DATABASE_URL });
let server, first, second, reviewer, outsider, venue, foreignVenue;
const digest = (value) => createHash("sha256").update(value).digest();

async function one(sql, values = []) {
  return (await db.query(sql, values)).rows[0];
}
async function member(mfa = false) {
  const token = randomBytes(32).toString("base64url"),
    csrf = randomBytes(32).toString("base64url");
  const { id } = await one(
    "INSERT INTO account(issuer,subject) VALUES ($1,$2) RETURNING id",
    [origin, randomUUID()],
  );
  await db.query("INSERT INTO profile(account_id) VALUES ($1)", [id]);
  await db.query(
    "INSERT INTO browser_session(token_hash,account_id,csrf_hash,mfa,expires_at) VALUES ($1,$2,$3,$4,now()+interval '1 hour')",
    [digest(token), id, digest(csrf), mfa],
  );
  return { id, token, csrf };
}
function request(path, method = "GET", actor, body, headers = {}) {
  return fetch(base + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      Origin: origin,
      ...(actor
        ? {
            Cookie: "__Host-pmv-session=" + actor.token,
            "X-CSRF-Token": actor.csrf,
          }
        : {}),
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    redirect: "manual",
  });
}

beforeAll(async () => {
  if (
    !process.env.DATABASE_URL ||
    !["pmv_source", "pmv_restored"].includes(
      new URL(process.env.DATABASE_URL).pathname.slice(1),
    )
  )
    throw new Error("Run against the disposable verification database");
  await db.connect();
  const clientSecret = randomBytes(32).toString("hex");
  issuerProcess = fork("tests/api/issuer.mjs", [], {
    env: { ...process.env, OIDC_CLIENT_SECRET: clientSecret },
    windowsHide: true,
  });
  const [{ issuer }] = await once(issuerProcess, "message");
  authOrigin = issuer;
  server = spawn(process.execPath, ["apps/api/dist/apps/api/src/main.js"], {
    cwd: process.env.PMV_TEST_WEB_BUILD || process.cwd(),
    env: {
      ...process.env,
      DATABASE_URL: process.env.PMV_RUNTIME_URL,
      PGUSER: "pmv_runtime",
      PGPASSWORD: "",
      PMV_SIMULATION_CALLBACK_SECRET: callbackSecret,
      PMV_SIMULATION_PROVIDER: providerId,
      PICKMYVIEW_MODE: "platform",
      PICKMYVIEW_SITE_ORIGIN: origin,
      PICKMYVIEW_API_PORT: port,
      OIDC_ISSUER: issuer,
      OIDC_CLIENT_ID: "fixture-client",
      OIDC_CLIENT_SECRET: clientSecret,
    },
    stdio: "inherit",
    windowsHide: true,
  });
  let ready = false;
  for (let n = 0; n < 100; n++) {
    if (server.exitCode !== null)
      throw new Error("API stopped before readiness");
    try {
      if ((await request("/matches")).ok) {
        ready = true;
        break;
      }
    } catch {
      /* Wait for loopback listen. */
    }
    await delay(100);
  }
  if (!ready) throw new Error("API readiness timed out");
  first = await member();
  second = await member();
  reviewer = await member(true);
  outsider = await member();
  venue = (
    await one(
      "INSERT INTO venue(name,city,time_zone) VALUES ('Test','Mumbai','Asia/Kolkata') RETURNING id",
    )
  ).id;
  foreignVenue = (
    await one(
      "INSERT INTO venue(name,city,time_zone) VALUES ('Other','Mumbai','Asia/Kolkata') RETURNING id",
    )
  ).id;
  await db.query(
    "INSERT INTO venue_role VALUES ($1,$2,'editor'),($3,$2,'reviewer')",
    [first.id, venue, reviewer.id],
  );
}, 20000);
afterAll(async () => {
  if (issuerProcess?.connected) issuerProcess.disconnect();
  if (server && server.exitCode === null && server.signalCode === null) {
    const exited = once(server, "exit");
    server.kill();
    await exited;
  }
  await db.end();
});

test("local issuer sign-in binds the browser, consumes the code and restores the member profile", async () => {
  async function login() {
    const login = await request("/account/login", "POST");
    expect(login.status).toBe(303);
    const browser = login.headers.getSetCookie()[0].split(";")[0];
    const authorize = await fetch(login.headers.get("location"), {
      redirect: "manual",
    });
    expect(authorize.status).toBe(303);
    const callback = new URL(authorize.headers.get("location"));
    const path = callback.pathname.slice(3) + callback.search;
    expect((await request(path)).status).toBe(401);
    const finish = await request(path, "GET", undefined, undefined, {
      Cookie: browser,
    });
    expect(finish.status).toBe(303);
    expect(
      (await request(path, "GET", undefined, undefined, { Cookie: browser }))
        .status,
    ).toBe(401);
    const cookies = finish.headers.getSetCookie();
    const value = (name) =>
      cookies
        .find((c) => c.startsWith(name + "="))
        .split(";")[0]
        .slice(name.length + 1);
    return {
      token: value("__Host-pmv-session"),
      csrf: value("__Host-pmv-csrf"),
    };
  }
  const signed = await login();
  const profile = { locale: "hi-IN", reduced_motion: true };
  expect(
    (await request("/account/profile", "PUT", signed, profile)).status,
  ).toBe(200);
  expect((await request("/account/session", "DELETE", signed)).status).toBe(
    204,
  );
  expect(
    await (await request("/account/profile", "GET", await login())).json(),
  ).toEqual(profile);
});

test.each([
  "issuer",
  "audience",
  "signature",
  "expiry",
  "state",
  "nonce",
  "pkce",
])("rejects the local provider fixture with invalid %s", async (fixture) => {
  const ready = once(issuerProcess, "message");
  issuerProcess.send({ fixture });
  await ready;
  const start = await request("/account/login", "POST");
  const cookie = start.headers.getSetCookie()[0].split(";")[0];
  const auth = await fetch(start.headers.get("location"), {
    redirect: "manual",
  });
  const callback = new URL(auth.headers.get("location"));
  if (fixture === "state") callback.searchParams.set("state", randomUUID());
  const response = await request(
    callback.pathname.slice(3) + callback.search,
    "GET",
    undefined,
    undefined,
    { Cookie: cookie },
  );
  expect(response.status).toBe(401);
  expect(response.headers.getSetCookie()).toHaveLength(0);
});

test("oversized JSON returns the public size-limit error before account lookup", async () => {
  const response = await request("/account/profile", "PUT", undefined, {
    locale: "a".repeat(3200),
  });
  expect(response.status).toBe(413);
  expect(await response.json()).toMatchObject({
    code: "TOO_LARGE",
    requestId: expect.any(String),
  });
});

test("parser errors use a server-generated correlation ID and private response", async () => {
  const response = await fetch(base + "/account/profile", {
    method: "PUT",
    body: "{unreadable",
    headers: { "Content-Type": "application/json", "X-Request-Id": "ignored" },
  });
  expect(response.status).toBe(400);
  expect(response.headers.get("cache-control")).toContain("no-store");
  expect(response.headers.get("x-powered-by")).toBeNull();
  const result = await response.json();
  expect(result).toEqual({
    code: "INVALID_REQUEST",
    detail: "Check the request fields.",
    requestId: response.headers.get("x-request-id"),
  });
  expect(result.requestId).toMatch(/^[a-f0-9-]{36}$/);
});

test("private reads require an unexpired opaque member session", async () => {
  expect((await request("/account/profile")).status).toBe(401);
  const expired = await member();
  await db.query(
    "UPDATE browser_session SET expires_at=now() WHERE account_id=$1",
    [expired.id],
  );
  expect((await request("/account/profile", "GET", expired)).status).toBe(401);
  expect(
    (
      await request("/account/guest", "POST", undefined, undefined, {
        Origin: "https://other.example",
      })
    ).status,
  ).toBe(403);
  const guest = await request("/account/guest", "POST");
  expect(guest.status).toBe(204);
  const cookies = guest.headers.getSetCookie();
  expect(cookies.find((c) => c.startsWith("__Host-pmv-session="))).toMatch(
    /HttpOnly/,
  );
  expect(
    cookies.every((c) => c.includes("Secure") && c.includes("SameSite=Lax")),
  ).toBe(true);
  expect(
    (
      await request("/account/profile", "GET", undefined, undefined, {
        Cookie: cookies.map((c) => c.split(";")[0]).join("; "),
      })
    ).status,
  ).toBe(401);
});
test("Guest and member offers, referral ownership, refresh, redirects and retry", async () => {
  const selection = {
    version: 1,
    domain: "Movies",
    provider: "Demo booking desk",
    scope: "dock-0-0.auditorium-v1",
    positions: ["B4"],
    party: 1,
  };
  const headers = { "X-PMV-Desk": "1" };
  const guest = await request("/account/guest", "POST");
  const cookies = guest.headers.getSetCookie().map((c) => c.split(";")[0]);
  const cookie = (name) =>
    cookies.find((c) => c.startsWith("__Host-pmv-" + name + "=")).split("=")[1];
  const anonymous = { token: cookie("session"), csrf: cookie("csrf") };
  for (const actor of [anonymous, first]) {
    const post = (data, extra = {}) =>
      request("/booking/offers", "POST", actor, data, { ...headers, ...extra });
    expect(
      (await post({ selection }, { "X-CSRF-Token": "invalid" })).status,
    ).toBe(403);
    expect(
      (await post({ selection }, { Origin: "https://unauthorized.invalid" }))
        .status,
    ).toBe(403);
    expect((await post({ selection: { ...selection, price: 0 } })).status).toBe(
      400,
    );
    expect(
      (await post({ selection: { ...selection, scope: "old" } })).status,
    ).toBe(409);
    const result = await post({ selection });
    expect(result.status).toBe(200);
    const { offer } = await result.json();
    expect(offer.stock.value).toBe("available");
    const key = randomUUID();
    const refer = (who, id = offer.id) =>
      request(
        "/booking/referrals",
        "POST",
        who,
        { offerId: id },
        { ...headers, "Idempotency-Key": key },
      );
    expect((await refer(second)).status).toBe(404);
    const receipts = await Promise.all([refer(actor), refer(actor)]);
    const [a, b] = await Promise.all(receipts.map((r) => r.json()));
    expect(a.referralId).toBeTruthy();
    expect(a.referralId).toBe(b.referralId);
    expect(a.confirmation).toBe("unavailable");
    const visit = await request(a.destination.slice(3), "GET", actor);
    expect(visit.status).toBe(303);
    expect(visit.headers.get("location")).toBe(
      "/provider-demo?ref=" + a.referralId,
    );
    expect((await request(a.destination.slice(3), "GET", second)).status).toBe(
      404,
    );
    const replay = await (
      await post({ selection, previous: a.referralId })
    ).json();
    expect(replay.receipt).toEqual(a);
    expect((await refer(actor, replay.offer.id)).status).toBe(409);
  }
});

test("profile changes are account-scoped and protected by origin and CSRF", async () => {
  const patch = { locale: "hi-IN", reduced_motion: true };
  expect(
    (
      await request("/account/profile", "PUT", first, patch, {
        Origin: "https://other.example",
      })
    ).status,
  ).toBe(403);
  expect(
    (
      await request("/account/profile", "PUT", first, patch, {
        "X-CSRF-Token": "",
      })
    ).status,
  ).toBe(403);
  expect(
    (
      await request("/account/profile", "PUT", first, {
        ...patch,
        account_id: second.id,
      })
    ).status,
  ).toBe(400);
  expect((await request("/account/profile", "PUT", first, patch)).status).toBe(
    200,
  );
  expect(
    await (await request("/account/profile", "GET", first)).json(),
  ).toEqual(patch);
  expect(
    await (await request("/account/profile", "GET", second)).json(),
  ).toEqual({ locale: "en-IN", reduced_motion: false });
});
test("edit permission is specific to venue and role", async () => {
  const path = (id) => "/admin/venues/" + id + "/drafts";
  expect(
    (await request(path(venue), "POST", first, { label: "East stand" })).status,
  ).toBe(201);
  for (const [user, id] of [
    [first, foreignVenue],
    [reviewer, venue],
    [outsider, venue],
  ]) {
    expect(
      (await request(path(id), "POST", user, { label: "Denied" })).status,
    ).toBe(403);
  }
  expect(
    (
      await one(
        "SELECT count(*)::int AS n FROM scene_draft WHERE venue_id IN ($1,$2)",
        [venue, foreignVenue],
      )
    ).n,
  ).toBe(1);
});
test("publication serializes competing reviewers and binds rights, history, audit and withdrawal", async () => {
  const category = (
    await one(
      "INSERT INTO category(domain_id,label) VALUES ('sports',$1) RETURNING id",
      [randomUUID()],
    )
  ).id;
  const event = (
    await one(
      "INSERT INTO event(category_id,title) VALUES ($1,'Fixture') RETURNING id",
      [category],
    )
  ).id;
  const sessionId = (
    await one(
      "INSERT INTO experience_session(event_id,venue_id,starts_at) VALUES ($1,$2,now()) RETURNING id",
      [event, venue],
    )
  ).id;
  const layoutId = (
    await one(
      "INSERT INTO layout(venue_id,revision) VALUES ($1,1) RETURNING id",
      [venue],
    )
  ).id;
  const manifestHash = randomBytes(32).toString("hex");
  const sectionId = (
    await one(
      "INSERT INTO section(layout_id,code) VALUES ($1,'A') RETURNING id",
      [layoutId],
    )
  ).id;
  const unitId = (
    await one(
      "INSERT INTO unit(layout_id,section_id,kind,label) VALUES ($1,$2,'seat','A1') RETURNING id",
      [layoutId, sectionId],
    )
  ).id;
  const scene = (
    await one(
      "INSERT INTO scene(layout_id,manifest_hash,submitter_id) VALUES ($1,$2,$3) RETURNING id",
      [layoutId, manifestHash, first.id],
    )
  ).id;
  const grant = (
    await one(
      "INSERT INTO asset_grant(venue_id,expires_at) VALUES ($1,now()+interval '1 hour') RETURNING id",
      [venue],
    )
  ).id;
  const asset = (
    await one(
      "INSERT INTO asset(venue_id,grant_id,content_hash) VALUES ($1,$2,$3) RETURNING id",
      [venue, grant, manifestHash],
    )
  ).id;
  await db.query("INSERT INTO scene_asset VALUES ($1,$2)", [scene, asset]);
  await db.query(
    "INSERT INTO validated_release(scene_id,manifest_hash) VALUES ($1,$2)",
    [scene, manifestHash],
  );
  const payload = { sessionId, layoutId, manifestHash, expectedVersion: 0 };
  const path = (v, op) => "/admin/venues/" + v + "/scenes/" + scene + "/" + op;
  await db.query("INSERT INTO venue_role VALUES ($1,$2,'reviewer')", [
    first.id,
    venue,
  ]);
  expect(
    (await request(path(venue, "publish"), "POST", first, payload)).status,
  ).toBe(403);
  await db.query("UPDATE browser_session SET mfa=true WHERE account_id=$1", [
    first.id,
  ]);
  expect(
    (await request(path(venue, "publish"), "POST", first, payload)).status,
  ).toBe(403);
  expect(
    (await request(path(foreignVenue, "publish"), "POST", reviewer, payload))
      .status,
  ).toBe(403);
  const pair = await Promise.all([
    request(path(venue, "publish"), "POST", reviewer, payload),
    request(path(venue, "publish"), "POST", reviewer, payload),
  ]);
  expect(pair.map((r) => r.status).sort()).toEqual([201, 409]);
  expect(
    (
      await one("SELECT count(*)::int AS n FROM outbox WHERE session_id=$1", [
        sessionId,
      ])
    ).n,
  ).toBe(1);
  expect(
    (
      await one(
        "SELECT count(*)::int AS n FROM audit_record WHERE venue_id=$1 AND action='publication.active' AND outcome='allowed'",
        [venue],
      )
    ).n,
  ).toBe(1);
  // AT-N03: keep the previous eligible pointer visible throughout failed staging
  // and separately during a transaction that never commits its new pointer.
  const readers = async () => {
    const results = await Promise.all(
      Array.from({ length: 8 }, async () => {
        const response = await request("/sessions/" + sessionId + "/layout");
        expect(response.status).toBe(200);
        return response.json();
      }),
    );
    for (const row of results)
      expect(row).toEqual({
        sessionId,
        venueId: venue,
        layoutRevision: layoutId,
        sceneId: scene,
        sceneHash: manifestHash,
        publicationVersion: 1,
      });
  };
  const pendingHash = randomBytes(32).toString("hex");
  const staged = await one(
    "INSERT INTO scene(layout_id,manifest_hash,submitter_id) VALUES ($1,$2,$3) RETURNING id",
    [layoutId, pendingHash, first.id],
  );
  const denied = await request(
    "/admin/venues/" + venue + "/scenes/" + staged.id + "/publish",
    "POST",
    reviewer,
    { ...payload, manifestHash: pendingHash, expectedVersion: 1 },
  );
  expect(denied.status).toBe(403);
  await readers();
  await db.query("BEGIN");
  try {
    await db.query(
      "INSERT INTO publication_history(session_id,venue_id,layout_id,scene_id,version,state) VALUES ($1,$2,$3,$4,2,'withdrawn')",
      [sessionId, venue, layoutId, scene],
    );
    await db.query("UPDATE publication SET version=2 WHERE session_id=$1", [
      sessionId,
    ]);
    await readers();
  } finally {
    await db.query("ROLLBACK");
  }
  await readers();
  await one(
    "INSERT INTO provider(id,label) VALUES ($1,'Fixture simulator') RETURNING id",
    [providerId],
  );
  const linkId = (
    await one(
      "INSERT INTO booking_link(provider_id,session_id,version,layout_id,permitted_origin,permitted_path,expires_at,source) VALUES ($1,$2,1,$3,$4,'/booking-demo',now()+interval '1 hour','demo') RETURNING id",
      [providerId, sessionId, layoutId, origin],
    )
  ).id;
  const keys = [linkId, providerId, sessionId, layoutId, unitId];
  // Keep the listing grant separate so withdrawal must propagate through the scene.
  await db.query(
    `WITH listing AS (INSERT INTO asset_grant(venue_id,expires_at)
       VALUES ($2,now()+interval '1 hour') RETURNING id)
     INSERT INTO discovery_snapshot(session_id,venue_id,grant_id,fixture_key,href,terms,tags,destination,expires_at,version,link_id)
     SELECT $1,$2,id,'linked-demo','/cricket/fixture','linkedfixture',ARRAY['demo'],'',now()+interval '1 hour',1,$3 FROM listing`,
    [sessionId, venue, linkId],
  );
  const listed = async (total) => {
    const response = await request("/sessions?q=linkedfixture&period=archive");
    expect(response.status).toBe(200);
    expect((await response.json()).total).toBe(total);
  };
  await listed(0);
  const priceId = (
    await one(
      "INSERT INTO price(link_id,provider_id,session_id,version,layout_id,unit_id,amount_minor,currency,exponent,source,demo,observed_at,expires_at) VALUES ($1,$2,$3,1,$4,$5,25000,'INR',2,'fixture',true,now(),now()+interval '10 minutes') RETURNING id",
      keys,
    )
  ).id;
  const stockId = (
    await one(
      "INSERT INTO availability(link_id,provider_id,session_id,version,layout_id,unit_id,state,source,demo,observed_at,expires_at) VALUES ($1,$2,$3,1,$4,$5,'available','fixture',true,now(),now()+interval '10 minutes') RETURNING id",
      keys,
    )
  ).id;
  await listed(1);
  const release = (site, version, link) =>
    one("SELECT discovery_release_available($1, $2, $3, $4) AS eligible", [
      sessionId,
      version,
      link,
      site,
    ]);
  expect((await release(origin, 1, null)).eligible).toBe(true);
  expect((await release(origin, 2, null)).eligible).toBe(false);
  expect((await release("https://example.invalid", 1, linkId)).eligible).toBe(
    false,
  );
  const offer = await request(
    "/sessions/" +
      sessionId +
      "/offers?" +
      new URLSearchParams({ link: linkId, unit: unitId, revision: layoutId }),
  );
  expect(await offer.json()).toMatchObject({
    amountMinor: "25000",
    eligible: true,
    source: "demo",
  });
  const choice = {
    sessionId,
    layoutId,
    unitId,
    providerId,
    linkId,
    publicationVersion: 1,
    priceId,
    stockId,
  };
  const headers = { "Idempotency-Key": randomUUID() };
  const refer = () => request("/referrals", "POST", first, choice, headers);
  const concurrent = await Promise.all([refer(), refer()]);
  expect(concurrent.map((r) => r.status)).toEqual([201, 201]);
  const [a, b] = await Promise.all(concurrent.map((r) => r.json()));
  expect(a.referralId).toBe(b.referralId);
  expect(
    (await request("/referrals/" + a.referralId, "GET", second)).status,
  ).toBe(404);
  const notice = {
    version: 1,
    providerId,
    referralId: a.referralId,
    eventId: randomUUID(),
    type: "simulated.confirmed",
    occurredAt: Date.now(),
  };
  function deliver(payload, time = Date.now(), signed = payload) {
    const signature = createHmac("sha256", Buffer.from(callbackSecret, "hex"))
      .update(time + "." + JSON.stringify(signed))
      .digest("hex");
    return request("/referrals/simulation-events", "POST", undefined, payload, {
      "X-PMV-Timestamp": String(time),
      "X-PMV-Signature": signature,
    });
  }
  expect((await deliver(notice)).status).toBe(409);
  expect((await deliver({ ...notice, providerId: randomUUID() })).status).toBe(
    403,
  );
  expect(
    (await deliver({ ...notice, eventId: randomUUID() }, Date.now(), notice))
      .status,
  ).toBe(403);
  expect((await deliver(notice, Date.now() - 301000)).status).toBe(403);
  expect(
    (await request("/referrals/simulation-events", "POST", undefined, notice))
      .status,
  ).toBe(403);
  const decision = await request(
    "/referrals/" + a.referralId + "/decision",
    "POST",
    first,
    { status: "simulated" },
  );
  expect(decision.status).toBe(201);
  expect(await decision.json()).toMatchObject({
    destination: origin + "/booking-demo?ref=" + a.referralId,
    status: "simulated",
  });
  const deliveries = await Promise.all([deliver(notice), deliver(notice)]);
  expect(deliveries.map((d) => d.status).sort()).toEqual([201, 409]);
  expect((await deliver({ ...notice, eventId: randomUUID() })).status).toBe(
    409,
  );
  expect(
    (await one("SELECT count(*)::int AS n FROM simulated_confirmation")).n,
  ).toBe(1);
  expect((await one("SELECT count(*)::int AS n FROM conversion")).n).toBe(0);
  await db.query(
    "UPDATE price SET observed_at=now()-interval '2 hours', expires_at=now()-interval '1 hour' WHERE id=$1",
    [priceId],
  );
  const stale = await request(
    "/sessions/" +
      sessionId +
      "/offers?" +
      new URLSearchParams({ link: linkId, unit: unitId, revision: layoutId }),
  );
  expect(await stale.json()).toMatchObject({
    sessionId,
    layoutRevision: layoutId,
    providerId,
    eligible: false,
    amountMinor: null,
    priceObservation: { status: "stale" },
    stockObservation: { status: "demo" },
  });
  expect((await refer()).status).toBe(410);
  await listed(0);
  await db.query(
    "UPDATE price SET expires_at=now()+interval '10 minutes' WHERE id=$1",
    [priceId],
  );
  expect((await refer()).status).toBe(201);
  await listed(1);
  await db.query("UPDATE asset_grant SET withdrawn_at=now() WHERE id=$1", [
    grant,
  ]);
  await listed(0);
  expect((await refer()).status).toBe(410);
  expect(
    (
      await request(path(venue, "publish"), "POST", reviewer, {
        ...payload,
        expectedVersion: 1,
      })
    ).status,
  ).toBe(410);
  expect(
    (
      await request(path(venue, "withdraw"), "POST", outsider, {
        ...payload,
        expectedVersion: 1,
      })
    ).status,
  ).toBe(403);
  expect(
    (
      await request(path(venue, "withdraw"), "POST", reviewer, {
        ...payload,
        expectedVersion: 1,
      })
    ).status,
  ).toBe(201);
  expect(
    (
      await one(
        "SELECT state FROM publication_history WHERE session_id=$1 AND version=2",
        [sessionId],
      )
    ).state,
  ).toBe("withdrawn");
  expect(
    (await request("/account/favorites/" + sessionId, "PUT", first)).status,
  ).toBe(204);
  expect(
    (await request("/account/favorites/" + sessionId, "PUT", first)).status,
  ).toBe(204);
  expect(
    await (await request("/account/favorites", "GET", first)).json(),
  ).toMatchObject({ items: [{ session_id: sessionId }] });
  expect(
    await (
      await request("/account/favorites?after=" + sessionId, "GET", first)
    ).json(),
  ).toEqual({ items: [], nextCursor: null });
  expect(
    (await request("/account/favorites?after=invalid", "GET", first)).status,
  ).toBe(400);
  expect(
    await (await request("/account/favorites", "GET", second)).json(),
  ).toMatchObject({ items: [] });
});

test("erasure removes the member correlation from retained simulated receipts", async () => {
  const before = await one("SELECT id FROM referral WHERE principal_scope=$1", [
    first.id,
  ]);
  expect(before).toBeDefined();
  expect((await request("/account/profile", "DELETE", first)).status).toBe(204);
  const receipt = await one(
    "SELECT principal_scope FROM referral WHERE id=$1",
    [before.id],
  );
  expect(receipt.principal_scope).not.toBe(first.id);
});

test("logout and erasure revoke session access", async () => {
  const user = await member();
  expect((await request("/account/session", "DELETE", user)).status).toBe(204);
  expect((await request("/account/profile", "GET", user)).status).toBe(401);
  const erased = await member();
  const other = { ...erased, token: randomBytes(32).toString("base64url") };
  await db.query(
    "INSERT INTO browser_session(token_hash,account_id,csrf_hash,mfa,expires_at) VALUES ($1,$2,$3,false,now()+interval '1 hour')",
    [digest(other.token), erased.id, digest(other.csrf)],
  );
  expect(
    (
      await request("/account/profile", "DELETE", erased, undefined, {
        "X-CSRF-Token": "",
      })
    ).status,
  ).toBe(403);
  expect(
    (
      await request("/account/profile", "DELETE", erased, undefined, {
        Origin: "https://invalid.example",
      })
    ).status,
  ).toBe(403);
  expect((await request("/account/profile", "GET", other)).status).toBe(200);
  expect((await request("/account/profile", "DELETE", erased)).status).toBe(
    204,
  );
  expect((await request("/account/profile", "GET", erased)).status).toBe(401);
  expect((await request("/account/profile", "GET", other)).status).toBe(401);
  expect(
    await one("SELECT 1 FROM profile WHERE account_id=$1", [erased.id]),
  ).toBeUndefined();
  expect(
    await one("SELECT account_id FROM erasure_tombstone WHERE account_id=$1", [
      erased.id,
    ]),
  ).toBeDefined();
});

test("private probes report catalogue access and fail closed during a grant outage", async () => {
  const health = (name) => fetch(new URL("/health/" + name, base));
  expect(await (await health("live")).json()).toEqual({ ok: true });
  expect(await (await health("ready")).json()).toEqual({ ok: true });
  await db.query("REVOKE SELECT ON discovery_snapshot FROM pmv_runtime");
  try {
    const failure = await health("ready");
    expect(failure.status).toBe(503);
    expect((await failure.json()).code).toBe("UNAVAILABLE");
    expect((await health("live")).status).toBe(200);
  } finally {
    await db.query("GRANT SELECT ON discovery_snapshot TO pmv_runtime");
  }
  expect((await health("ready")).status).toBe(200);
});

test("served OpenAPI matches the reviewed contract and declares its path parameters", async () => {
  const expected = require("../../apps/api/src/platform/openapi.json");
  const response = await request("/openapi.json");
  expect(await response.json()).toEqual(expected);
  for (const [path, methods] of Object.entries(expected.paths)) {
    for (const operation of Object.values(methods)) {
      const params = operation.parameters || [];
      for (const match of path.matchAll(/\{(\w+)\}/g)) {
        expect(params).toContainEqual(
          expect.objectContaining({
            name: match[1],
            in: "path",
            required: true,
          }),
        );
      }
    }
  }
});

test("registration and recovery entry pages return to the persistent local-provider profile", async () => {
  const child = spawn(process.execPath, ["tests/api/account-browser.mjs"], {
    env: { ...process.env, PICKMYVIEW_AUTH_ORIGIN: authOrigin },
    stdio: "inherit",
    windowsHide: true,
  });
  const [status] = await once(child, "exit");
  expect(status).toBe(0);
}, 90000);

test("discovery lists seven eligible domains and resumes a bounded page", async () => {
  const ids = new Set();
  for (const domain of [
    "sports",
    "movies",
    "entertainment",
    "railways",
    "buses",
    "airlines",
    "cruises",
  ]) {
    const filters = { domain, period: "archive", limit: "2", sort: "date" };
    const first = await request("/sessions/search", "POST", undefined, filters);
    expect(first.status).toBe(200);
    const page = await first.json();
    expect(page.total).toBeGreaterThan(2);
    expect(page.items).toHaveLength(2);
    for (const item of page.items) {
      expect(item.domain).toBe(domain);
      ids.add(item.id);
    }
    const more = await request("/sessions/search", "POST", undefined, {
      ...filters,
      cursor: page.nextCursor,
    });
    expect(more.status).toBe(200);
    const next = await more.json();
    expect(next.asOf).toBe(page.asOf);
    expect(next.items.every((item) => !ids.has(item.id))).toBe(true);
  }
});
test("discovery filters normalized terms, checks ranges and honors saved scope", async () => {
  const found = await request("/sessions?q=%20WANKHEDE%20&period=archive");
  expect(found.status).toBe(200);
  const { items } = await found.json();
  expect(items).toHaveLength(1);
  expect(items[0].href).toBe("/cricket/wankhede");
  expect((await request("/sessions?min=10&max=5")).status).toBe(400);
  expect(
    (await request("/sessions/search", "POST", undefined, { saved: "1" }))
      .status,
  ).toBe(401);
  expect(
    (await request("/account/favorites/" + items[0].id, "PUT", second)).status,
  ).toBe(204);
  const saved = await request("/sessions/search", "POST", second, {
    saved: "1",
    q: "Wankhede",
    period: "archive",
  });
  expect((await saved.json()).items.map((item) => item.id)).toEqual([
    items[0].id,
  ]);
});

test("records a real discovery plan and warm loopback search latency", async () => {
  jest.doMock("../../apps/api/dist/apps/api/src/platform/identity", () => ({
    Identity: class {},
  }));
  const {
    DiscoveryController,
  } = require("../../apps/api/dist/apps/api/src/platform/discovery");
  const {
    Prisma,
  } = require("../../apps/api/dist/apps/api/generated/client/client");
  let plan;
  const service = new DiscoveryController(
    {
      async $queryRaw(strings, ...args) {
        const statement = Prisma.sql(strings, ...args);
        plan = (
          await db.query(
            "EXPLAIN (ANALYZE,BUFFERS,FORMAT JSON) " + statement.text,
            statement.values,
          )
        ).rows[0]["QUERY PLAN"];
        return (await db.query(statement.text, statement.values)).rows;
      },
    },
    {},
  );
  const filters = { q: "wankhede", period: "archive" };
  const page = await service.list(filters, { headers: {} });
  expect(page.items.length).toBe(1);
  const timings = [];
  for (let i = 0; i < 25; i++) {
    const start = performance.now();
    const response = await request(
      "/sessions/search",
      "POST",
      undefined,
      filters,
    );
    expect((await response.json()).total).toBe(1);
    timings.push(performance.now() - start);
  }
  timings.sort((a, b) => a - b);
  require("node:fs").writeFileSync(
    require("node:path").join(process.env.TEMP, "phase4-discovery-plan.json"),
    JSON.stringify(
      {
        fixtures: (
          await one("SELECT count(*)::int AS n FROM discovery_snapshot")
        ).n,
        plan,
        medianMs: timings[12],
        p95Ms: timings[23],
        worstMs: timings[24],
      },
      null,
      2,
    ),
  );
});

test("withdrawal removes a saved discovery listing from search immediately", async () => {
  const actor = await member();
  const filters = { period: "archive", q: "Konkan Tide", sort: "recommended" };
  const [sailing] = (
    await (await request("/sessions/search", "POST", actor, filters)).json()
  ).items;
  expect(sailing.category).toBe("Cruise");
  expect(
    (await request("/account/favorites/" + sailing.id, "PUT", actor)).status,
  ).toBe(204);
  expect(
    (
      await (
        await request("/sessions/search", "POST", actor, {
          ...filters,
          saved: "1",
        })
      ).json()
    ).total,
  ).toBe(1);
  await db.query(
    "UPDATE asset_grant g SET withdrawn_at=now() FROM discovery_snapshot s WHERE s.grant_id=g.id AND s.session_id=$1",
    [sailing.id],
  );
  expect(
    (
      await (
        await request("/sessions/search", "POST", actor, {
          ...filters,
          saved: "1",
        })
      ).json()
    ).total,
  ).toBe(0);
});

test("price bounds, domain features and venue-local dates combine before sorting", async () => {
  const read = async (filters) => {
    const response = await request(
      "/sessions/search",
      "POST",
      undefined,
      filters,
    );
    expect(response.status).toBe(200);
    return response.json();
  };
  const matches = await read({ q: "harbour", period: "archive", limit: "50" });
  const titles = matches.items.map((i) =>
    i.title.toLowerCase().startsWith("harbour"),
  );
  expect(titles).toContain(true);
  expect(titles).toContain(false);
  expect(titles.lastIndexOf(true)).toBeLessThan(titles.indexOf(false));
  for (const sort of ["price", "duration", "date"]) {
    const page = await read({ sort, period: "archive", limit: "50" });
    const values = page.items.map((item) =>
      sort === "date"
        ? Date.parse(item.startsAt)
        : (item[sort === "duration" ? "minutes" : "amount"] ?? Infinity),
    );
    expect(values).toEqual(values.slice().sort((a, b) => a - b));
  }
  const filters = {
    domain: "cruises",
    category: "Yacht",
    tag: "Private yacht",
    from: "2027-02-21",
    to: "2027-02-21",
    max: "16000",
    period: "archive",
  };
  const yachts = await read(filters);
  expect(yachts.items.map((i) => i.href)).toEqual(["/yachts/lagoon"]);
  expect((await read({ ...filters, max: "15999" })).total).toBe(0);
  expect((await read({ ...filters, domain: "airlines" })).total).toBe(0);
  const page = await read({ domain: "movies", period: "archive", limit: "2" });
  expect(
    (
      await request("/sessions/search", "POST", undefined, {
        domain: "airlines",
        period: "archive",
        limit: "2",
        cursor: page.nextCursor,
      })
    ).status,
  ).toBe(400);
});
