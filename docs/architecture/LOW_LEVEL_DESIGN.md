# Module interfaces and state
Selection is a plain record of session, revision, active unit and up to two pins. The viewer adapter accepts load, select, compare, suspend and dispose commands and emits ready, progress, settled or recoverableError with a generation ID. Ignore stale generations. Motion and quality remain local mutable state. A refresh that changes the layout prompts reselection. Public modules exchange DTOs through typed ports; each module writes its own tables.

Catalogue resolves published sessions, Layout validates unit membership, AssetRegistry supplies content hashes, OfferReader applies expiry, ReferralResolver validates grants and Ranker consumes read-only facts. Use schema-validated environment configuration at startup. Log request IDs, revision and stable error codes; exclude queries, cookies and provider secrets. Use PascalCase types, camelCase fields and snake_case database columns. [Contracts and error semantics](API_ARCHITECTURE.md).

## Event discovery

```mermaid
sequenceDiagram
    Customer->>Web: Choose city and date
    Web->>Catalogue: Request cursor page
    Catalogue->>Database: Read published sessions
    Catalogue->>Web: Return page and asOf
```

## Venue loading

```mermaid
sequenceDiagram
    Web->>Viewer: Open layout revision
    Viewer->>CDN: Fetch manifest and coarse section
    Viewer->>Web: Section ready for input
    Viewer->>CDN: Fetch selected row detail
```

## Seat selection

```mermaid
sequenceDiagram
    Customer->>Web: Pick instance or list item
    Web->>Layout: Resolve revision and unit
    Layout->>Web: Return anchor or section fallback
    Web->>Viewer: Highlight selected unit
```

## First-person transition

```mermaid
sequenceDiagram
    Web->>Camera: Select anchor and motion preference
    Camera->>Camera: Sample current pose and interpolate
    Customer->>Web: Select second unit
    Web->>Camera: Retarget from current pose
    Camera->>Web: Announce final settled unit
```

## Seat comparison

```mermaid
sequenceDiagram
    Customer->>Web: Pin A and B
    Web->>Layout: Validate common session revision
    Layout->>Web: Return matched view metadata
    Web->>Viewer: Render matched poses or stills
```

## Provider handoff

```mermaid
sequenceDiagram
    Customer->>Web: Confirm named provider
    Web->>Referral: Submit IDs and request key
    Referral->>Database: Lock grants and pointer, validate scope, deduplicate
    Referral->>Web: Return authorized destination or unavailable
```

## AI recommendations

```mermaid
sequenceDiagram
    Web->>Ranker: Supply session and hard constraints
    Ranker->>Catalogue: Retrieve fresh facts
    Ranker->>Assistant: Explain eligible IDs
    Assistant->>Web: Validated explanations or ranked cards
```

## Asset management

```mermaid
sequenceDiagram
    Editor->>Worker: Submit staged manifest and evidence
    Worker->>Store: Verify bytes and derivatives
    Reviewer->>Catalogue: Approve rights and checks
    Catalogue->>Database: Atomically activate revision
```

Guest mutations traverse same-origin ingress with the session cookie and CSRF proof. Resolve the publication once per read. Fetch immutable geometry and dynamic observations independently, validate the returned revision before merging them in the shell, and discard obsolete generations. On pointer conflict clear incompatible pins, announce the change and keep keyboard focus on the session. Save the operation key across referral retries and reauthorize even an existing referral. Publication, withdrawal and retry ordering follow the [database transaction contract](../database/DATABASE_DESIGN.md).
