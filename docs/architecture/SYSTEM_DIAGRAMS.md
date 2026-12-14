# Context and data flows
```mermaid
flowchart LR
 Customer -->|discover and compare| PMV[PickMyView]
 Operator -->|authorized revisions| PMV
 PMV -->|explicit handoff| Provider
 Provider -->|agreed conversion reports| PMV
```

## Containers and deployment boundaries
```mermaid
flowchart TD
 Browser -->|HTTPS| Web[Web shell]
 Browser -->|versioned assets| CDN
 CDN --> Store[Object store]
 Web --> API[Private modular API]
 Browser -->|same-origin v1| Ingress[HTTPS ingress]
 Ingress -->|private authenticated hop| API
 API --> DB[(PostgreSQL)]
 Worker[Validation worker] --> Store
 Worker --> DB
 API --> Rank[Optional ranking adapter]
 Rank -->|minimal fact packet| LLM[External language model]
 API -->|validated result| Ingress
```

## Components inside the application
```mermaid
flowchart LR
 Route --> Catalog
 Route --> Selection
 Selection --> List
 Selection --> Viewer
 Viewer --> Loader
 Viewer --> Camera
 Viewer --> Quality
 Catalog --> Session
 Session --> Revision
 Revision --> Units
 Selection --> Referral
 Referral --> PartnerGrant
```

Browser input and partner payloads cross separate trust boundaries. The private API verifies venue scope on each mutation; worker credentials write only staging assets until publication. Viewer fetches eligible assets through the CDN under the release rights policy to keep large binary traffic off the API. [Threat model](../security/THREAT_MODEL.md).
