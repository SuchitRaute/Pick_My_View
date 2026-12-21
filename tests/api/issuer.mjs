// Test-only HTTPS issuer. All codes, subjects and signing keys are local fixtures.
import { createServer } from "node:https";
import { readFileSync } from "node:fs";
import { createHash, randomUUID } from "node:crypto";
import { exportJWK, generateKeyPair, SignJWT } from "jose";

const { publicKey, privateKey } = await generateKeyPair("RS256");
const key = {
  ...(await exportJWK(publicKey)),
  kid: "fixture",
  alg: "RS256",
  use: "sig",
};
const pending = new Map();
const alternate = await generateKeyPair("RS256");
// A test selects the next response through the child process channel.
let nextCase = "valid";
process.on("message", ({ fixture }) => {
  nextCase = fixture;
  process.send({ ready: fixture });
});
const server = createServer(
  {
    key: readFileSync(process.env.PMV_FIXTURE_TLS_KEY),
    cert: readFileSync(process.env.PMV_FIXTURE_TLS_CERT),
  },
  async (req, res) => {
    const url = new URL(req.url, issuer);
    const send = (data, status = 200) => {
      res.writeHead(status, {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
      });
      res.end(JSON.stringify(data));
    };
    if (url.pathname === "/.well-known/openid-configuration") {
      return send({
        issuer,
        authorization_endpoint: issuer + "/authorize",
        token_endpoint: issuer + "/token",
        jwks_uri: issuer + "/keys",
        response_types_supported: ["code"],
        subject_types_supported: ["public"],
        id_token_signing_alg_values_supported: ["RS256"],
        code_challenge_methods_supported: ["S256"],
        token_endpoint_auth_methods_supported: ["client_secret_post"],
      });
    }
    if (url.pathname === "/keys") return send({ keys: [key] });
    if (url.pathname === "/authorize") {
      if (
        url.searchParams.get("client_id") !== "fixture-client" ||
        url.searchParams.get("redirect_uri") !==
          "https://localhost:15443/v1/account/callback" ||
        url.searchParams.get("code_challenge_method") !== "S256"
      )
        return send({ error: "invalid_request" }, 400);
      const code = randomUUID();
      pending.set(code, {
        fixture: nextCase,
        nonce: url.searchParams.get("nonce"),
        challenge:
          nextCase === "pkce"
            ? randomUUID()
            : url.searchParams.get("code_challenge"),
      });
      nextCase = "valid";
      const callback = new URL(url.searchParams.get("redirect_uri"));
      callback.searchParams.set("state", url.searchParams.get("state"));
      callback.searchParams.set("code", code);
      res.writeHead(303, { Location: callback.href });
      res.end();
      return;
    }
    if (url.pathname === "/token" && req.method === "POST") {
      let body = "";
      for await (const chunk of req) body += chunk;
      const form = new URLSearchParams(body),
        code = form.get("code"),
        data = pending.get(code);
      pending.delete(code);
      if (
        !data ||
        form.get("client_secret") !== process.env.OIDC_CLIENT_SECRET ||
        createHash("sha256")
          .update(form.get("code_verifier") ?? "")
          .digest("base64url") !== data.challenge
      )
        return send({ error: "invalid_grant" }, 400);
      const token = await new SignJWT({
        nonce: data.fixture === "nonce" ? randomUUID() : data.nonce,
      })
        .setProtectedHeader({ alg: "RS256", kid: key.kid })
        .setIssuer(data.fixture === "issuer" ? issuer + "/other" : issuer)
        .setAudience(
          data.fixture === "audience" ? "other-client" : "fixture-client",
        )
        .setSubject("local-member")
        .setIssuedAt()
        .setExpirationTime(
          data.fixture === "expiry"
            ? Math.floor(Date.now() / 1000) - 600
            : "2m",
        )
        .sign(data.fixture === "signature" ? alternate.privateKey : privateKey);
      return send({
        token_type: "Bearer",
        access_token: randomUUID(),
        id_token: token,
      });
    }
    send({ error: "not_found" }, 404);
  },
);
let issuer;
server.listen(0, "127.0.0.1", () => {
  issuer = "https://127.0.0.1:" + server.address().port;
  process.send({ issuer });
});
process.on("disconnect", () => server.close());
