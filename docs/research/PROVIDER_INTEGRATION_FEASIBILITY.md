# Provider decision gates
| Domain | Candidate permission and mapping | Safe initial experience |
|---|---|---|
| Movies, sports, entertainment | Exhibitor, promoter or ticketing partner authorizes event URL, identifiers, marks and licensed layout for that performance. | Cricket match discovery with evidence labels and a local handoff explanation while authorization is unavailable. |
| Railways | Confirm applicable IRCTC arrangement, permitted links, data fields and allocation language. [Published agent rules](https://contents.irctc.co.in/en/Rules%20%26%20Regulations%20for%20the%20Agents.pdf) | Coach education and berth preference only. |
| Buses | Operator or authorized aggregator maps dated service, deck and seat labels. | Sample seater/sleeper layout. |
| Airlines | Carrier or distributor grants access, matches offer and cabin revision. [Amadeus FAQ](https://admin.developers.amadeus.com/self-service/apis-docs/guides/developer-guides/faq/) | Cabin comparison with aircraft-change disclosure. |
| Cruises and yachts | Operator approves deck imagery, sailing and cabin class or charter enquiry destination. | Deck and cabin preview. |

Partner onboarding requires a signed grant, sandbox fixture, domain allowlist, identifier crosswalk, freshness policy and withdrawal contact. Verify rights for embedding, caching and derived renders separately. Disable expired mappings immediately. Offer an authorized event-level handoff only when its landing scope is clear. No provider access established.
