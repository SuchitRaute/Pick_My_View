# Revision and referral relationships
```mermaid
erDiagram
 DOMAIN ||--o{ CATEGORY : contains
 CATEGORY ||--o{ EVENT : classifies
 EVENT ||--o{ SESSION : schedules
 VENUE ||--o{ LAYOUT : versions
 SESSION ||--o| PUBLICATION : points
 LAYOUT ||--o{ PUBLICATION : configures
 SCENE ||--o{ PUBLICATION : activates
 SESSION ||--o{ PUBLICATION_HISTORY : records
 PUBLICATION_HISTORY ||--o{ PRICE : scopes
 PUBLICATION_HISTORY ||--o{ STOCK : scopes
 UNIT ||--o{ PRICE : quotes
 UNIT ||--o{ STOCK : observes
 SCENE ||--o{ RELEASE_GRANT : requires
 RIGHTS_GRANT ||--o{ RELEASE_GRANT : licenses
 ASSET ||--o{ DERIVATIVE_EDGE : source
 ASSET ||--o{ DERIVATIVE_EDGE : derivative
 USER ||--o{ VENUE_ROLE : holds
 VENUE ||--o{ VENUE_ROLE : scopes
 LAYOUT ||--o{ SECTION : divides
 SECTION ||--o{ UNIT : contains
 UNIT ||--o| SEAT : describes
 UNIT ||--o| BERTH : describes
 UNIT ||--o| CABIN : describes
 LAYOUT ||--o{ SCENE : renders
 SCENE ||--o{ SCENE_ASSET : uses
 ASSET ||--o{ SCENE_ASSET : supplies
 SCENE ||--o{ ANCHOR : frames
 UNIT ||--o{ ANCHOR : positions
 PROVIDER ||--o{ BOOKING_LINK : permits
 SESSION ||--o{ BOOKING_LINK : offers
 PUBLICATION_HISTORY ||--o{ REFERRAL : binds
 BOOKING_LINK ||--o{ REFERRAL : receives
 REFERRAL ||--o| CONVERSION : attributes
 USER ||--o{ FAVORITE : saves
 SESSION ||--o{ FAVORITE : identifies
```

A session can have different providers with distinct scopes. Composite membership checks prevent mixing units from different configurations. [Full relation catalogue](DATABASE_DESIGN.md).

## Simulator event relationship

A published referral can have zero or one local test confirmation. `simulated_confirmation(provider_id, referral_id)` references the same pair on `referral`. Provider and event ID identify each statement from the simulator. The [database record](DATABASE_DESIGN.md#local-confirmation-exercise) explains why commercial conversion remains separate.
