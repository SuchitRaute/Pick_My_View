# Phase 9 · Helping someone choose a seat

A family wants two seats together and can spend ₹3,000 in total. Even a spectacular view cannot make a ₹3,200 pair eligible. The first job is to check every member of the pair. Then we can compare views and prices.

## Starting point

On 31 December we verified the [Phase 8 handover](../docs/design/PHASE_08.md#local-acceptance-on-31-december-2026). The current assistant counts matching preferences and uses the existing seat score and price to break ties. We will compare that order with a small model that learns from practice choices. The [checklist](../docs/design/PHASE_09.md) separates measured results from plans.

The founder authorized local development with ₹0 for AI and APIs. We have no real customer training data or commercial inventory rights. Ask a visitor whether “under ₹3,000” means each seat or the whole group before judging the result.

## What changed

Open **Position assistant** in a layout. Try “दो सीटें कुल ₹३,०००” or “do seats saath mein 1500 tak each”. Review the group size and the price limit. Add a detail or change the fields. A mandatory category or access need can leave no eligible positions. Try a different journey or edit a requirement yourself.

The server checks the layout again. Suppose two cinema chairs have consecutive numbers but an aisle separates them. The assistant excludes that pair. A better camera angle cannot bring it back. If a railway berth appears, it is a preference. If a flight shows ₹480, check whether this is the seat fee. It does not buy a ticket.

Use **Inspect** to see a suggestion. Choose **Helpful** or **Unhelpful**, select the option to use feedback and apply again. The assistant can use the last rating for this layout, or your current comparison, to reorder eligible choices. Clear feedback or remove saved preferences to forget those choices. No real customer history went into training.

## How we tested the learning

We made 9,427 practice comparisons using the fictional catalogue. The computer learned eight numbers that help it weigh evidence such as view, comfort and savings. We compared it with the old order on 16 separately written tasks. A ranking score closer to 1 means our preferred options appeared nearer the top.

The original order scored **0.717**. The first learned order scored **0.972**. We saw one film pair get worse and noticed that one learned weight could favor a more expensive option just for costing more. We kept the old order for adjacent groups and removed that price effect. The resulting order scored **0.958** on the same tasks. No tested task scored below the original order with these safeguards. These are practice results. Real customers have yet to judge the suggestions.

[Fixture results and original failures](../docs/design/PHASE_09.md#implementation-and-evaluation) cover the eight examples in our seven domains. The language checks passed eight examples each in English, Hindi and Hinglish. A limited set of phrases cannot represent every way customers ask for seats.

**Interview lesson.** Ask someone to choose a pair, explain why it was suggested, then lower the budget until no pair qualifies. Listen for whether the visitor understands which requirement would have to change and who makes the final allocation.
