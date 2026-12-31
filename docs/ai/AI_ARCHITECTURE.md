# Grounded assistance in Phase 9
Translate natural-language constraints to a strict schema of domain, session, budget, accessibility requirements and locale. Confirm ambiguous hard requirements. Retrieve versioned facts from read-only application ports. Rank eligible units and hand the explanation provider a bounded packet with fact IDs, timestamps and source labels. Return unit IDs, reasons and missing facts. Reject invented identifiers, unsupported values and expired prices on the server. The assistant has no booking, file, network-fetch or administrative tool.

Use deterministic cards when the model times out, coverage is poor or budget is exhausted. Treat venue descriptions, retrieved documents and user text as untrusted data. Restrict retrieval to approved versioned operator sources. Add retrieval-augmented policy answers only when citation freshness and access isolation are demonstrable. Redact identifiers before provider transfer and omit raw chat from default analytics.

Select a hosted/local model by bilingual task accuracy, grounded-field fidelity, first-answer latency and cost per accepted comparison. Cap input/output size, daily user and project usage, and concurrent requests. Evaluate on English/Hindi, stale offers, missing access evidence, budget conflicts and instruction-like venue text. Block release for fabricated price, availability or accessibility facts. [Ranking model](RECOMMENDATION_SYSTEM.md).

## Phase 9 local implementation

[Decision and evaluation](../design/PHASE_09.md) · [Strict request](../../apps/api/src/intelligence/ranking.ts) · [Browser verification](../../apps/web/features/intelligence/recommendations.ts)

The shared assistant handles the seven approved domains. Two voyage fixtures use one design. The original Cricket request remains a separate API. No hosted model or downloaded language weights are required. A bounded pattern interpreter recognizes common English, Hindi and Hinglish expressions and Devanagari digits. It maps words to a controlled vocabulary, amounts, party size, access, adjacency and priorities. A visitor can clarify, edit, reset or explicitly start with manual choices. Unknown or conflicting categories require review. This vocabulary has limited coverage and cannot interpret arbitrary conversation.

```mermaid
flowchart LR
  Q[Local query] --> P[Review preferences]
  P --> V[Validate scoped request]
  V --> C[Read simulated catalogue]
  C --> E[Filter each member]
  E --> R[Local pairwise ranker or baseline]
  R --> O[Check offer and expiry]
  O --> D[Verify IDs and display facts]
  D --> I[Inspect or compare]
```

The browser sends structured choices to the same-origin API. Free-form assistant text stays in the tab. Only recognized route fields are forwarded. The server never dereferences a supplied URL. It reconstructs the dated layout, checks its scope and ranks only the eligible rows. The model receives eight bounded numeric features. It can reorder rows and cannot create a price, identifier, action or explanation. An ID is meaningful only with its fixture and scope. The UI verifies every returned group against the same layout before presenting descriptions and estimated totals. Geometry, modeled access, simulated stock and missing evidence remain distinguishable. No API response is a booking instruction.

Opt-in personalization uses the latest feedback for the same scope, or the current selection and comparison. The bounded similarity adjustment operates inside a match tier and never reintroduces an excluded option. Saved preferences and feedback use per-domain tab storage with separate guest and demo member keys. A successful account profile lookup selects a local session namespace derived from a one-way digest of the session's browser proof. The proof is excluded from ranking and storage. Account logout clears those session entries. This is session personalization without cross-device history. Implicit inference of sensitive traits and online retraining are out of scope.

Any future training on interactions requires explicit training consent, a recorded purpose and policy version, revocable pseudonymous records, a deletion mechanism, temporal separation and a fresh evaluation. Current feedback is a private reordering signal only. No research data collection was enabled.
