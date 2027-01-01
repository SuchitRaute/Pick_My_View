# STRIDE review
| Class and boundary | Threat | Control and planned verification |
|---|---|---|
| Spoofing, partner → API | False conversion receipt | Authenticated reports, timestamp and scoped receipt ID. Repeated fixture accepted once. |
| Tampering, upload → CDN | Scene revision changes after review | Hash manifest, restricted staging, immutable publication. Altered asset rejected. |
| Repudiation, editor → admin | Unattributed withdrawal | Scoped actor/action audit with protected retention. Reconstruct one revision timeline. |
| Information disclosure, model → provider | Personal profile enters assistant request | Minimal fact projection, redacted telemetry. Verify outbound payload against allowlist. |
| Denial of service, browser → viewer | Pathological texture or oversized mesh | Enforce decoded budgets before publication; validate fallback with rejected asset fixture. |
| Elevation, editor → venue | Reviewer mutates another operator's layout | Per-venue authorization and independent review. Cross-venue fixture denied. |

Record residual risks including device driver faults, abuse of legitimate referrals and stale partner evidence. Review before each new integration. Escalate suspected compromise to the project owner, disable affected paths and rehearse restore before reopening.

## Phase 10 review · 1 January 2027

Use [OWASP ASVS](https://asvs.owasp.org/), [API risks](https://owasp.org/API-Security/editions/2023/en/0x11-t10/) and [REST guidance](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html) to organize checks. Ratings below describe potential impact given the stated access. They are design risks, not confirmed incidents or a certification.

| Boundary | Severity and exposure | Consequence | Safeguard and remaining decision |
| --- | --- | --- | --- |
| Browser and APIs | Medium, ordinary client | Unbounded work or private response reuse | Request size, admission, error hygiene, framing and cache controls. Require TLS and trusted ingress before exposure. |
| Identity and administration | High, valid account or issuer access | Cross-account changes or unauthorized publication | OIDC, browser-bound login, session revocation, origin plus CSRF, venue roles and independent MFA review. Qualify the external issuer and recovery separately. |
| Database and restore | High, service or backup access | Overbroad access or restored personal data | Scoped queries, transactional state, private restore with tombstone replay. Separate migration and runtime roles. |
| Offers, referrals and events | High, partner capability required for real commerce | Misattribution or misdirected customer | Local simulations only. Fresh authoritative inventory, destination policy, scoped retries and authenticated events. Require written grants. |
| Model and language | Medium, ordinary input or changed artifact | Incorrect eligibility, cost or private preference disclosure | Bounded typed intent, local catalogue, digest, deterministic filters and fallback. Keep external inference off. |
| Assets, files and devices | High for unauthorized publication, medium for consent loss | Rights violation, resource exhaustion or unexpected sensing | Authored assets only. Keep public upload disabled pending isolated decoding and size enforcement. Test permission, loss and exit. |
| Dependencies and release | High, package or deploy access | Build compromise or secret disclosure | Lock integrity, minimal installation, staged review and immutable releases. Require reviewed provenance, credentials and operational sign-off. |

Track validation and residual decisions in the [Phase 10 register](../design/PHASE_10.md).

The [release checklist](../design/PHASE_10_READINESS.md) assigns controls for HTTPS ingress, CSP, database grants, telemetry, privacy, provider withdrawal and incident response. The [local database role](../../tests/database/runtime.sql) now denies UPDATE statements on every table where a grant exists only for locking. The integration supply chain, external issuer, enforcement across replicas and real partner credentials still require review before exposure.
