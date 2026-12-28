# Apps > Landing

The public website. Its visitors already want a service like this, so it convinces them that Motakaro is the right one and takes them to book a call.

## Structure

- `components/main` has the sections of the home page in order, `components/layout` the pieces that every page shares and `components/chatbot` the assistant.
- `server` protects what is public: it limits the requests and checks the messages before they reach the model.

## Patterns

- Texts use `Heading1`, `Heading2`, `Heading3` and `Paragraph`, without their own sizes or weights. A new kind of text gets its own component in `app-heading.tsx`.
- Pages are made of `SectionWrapper`, `SectionInner` and `SectionContent`, which keep the same margins and lines.
- On black cards the text is white, never grey.
- Every page leads to `ContactLink`, the only way to the call.
- Results, clients and testimonials are only the real ones.
- There is no session, so everything that comes from a visitor is limited and validated. The limits of the chatbot are in `chatbot-limits.ts`, for the browser and the server.

<!-- NEXTJS AGENT RULES START -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

<!-- NEXTJS AGENT RULES END -->
