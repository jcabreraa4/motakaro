# Packages > Trigger

The work that does not fit in Convex, because it is too long or too large, like copying a video.

## Structure

- `src/trigger` has one file per task, exported in its `index.ts`.
- `src/index.ts` exports only the types, which is what the backend imports.

## Patterns

- Only Convex starts the tasks, and saves the result in the function of `onComplete`.
- A task receives all it needs, like the links that are already signed, and never reads the database.
- Each start has an `idempotencyKey`, since the event that starts it can arrive twice.
- What fits in Convex stays in Convex.

<!-- TRIGGER.DEV SKILLS START -->

## Trigger.dev agent skills

This project has Trigger.dev agent skills installed in `.agents/skills/`. Before writing or changing Trigger.dev code (background tasks, scheduled tasks, realtime, or chat.agent AI agents), load the most relevant skill: `trigger-chat-agent-advanced`, `trigger-cost-savings`, `trigger-getting-started`, `trigger-realtime-and-frontend`, `trigger-authoring-chat-agent`, `trigger-authoring-tasks`.
<!-- TRIGGER.DEV SKILLS END -->
