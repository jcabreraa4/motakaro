# Packages > Agents

The chat with the agents, the same in `admins` and `clients`.

## Structure

- `src/components` has one component for each part of a message, chosen in `agents-message.tsx`.
- `src/utils/group-parts.ts` joins the parts: the steps in one line, and the records in their cards.
- `src/utils/agents-records.ts` says how each app gives the cards of its sections.

## Patterns

- The answer comes first. The steps of the agent stay in one closed line, and nothing is a box inside another box.
- A question says what will happen and shows the record as it will be, with short buttons.
- Records are shown with the same card and the same menu as in their section.
- The chat never talks about costs, and the details of a step are only seen by opening it.
