# Packages > UI

The components and styles without a topic, for all the apps.

## Structure

- `src/components` has the components of shadcn, and `magicui` the ones of Magic UI. They are added with the shadcn CLI and change as little as possible, so they can be updated.
- `src/components/custom` has our own pieces, made with the ones above.
- `src/styles/globals.css` has the colors, the fonts and the packages where Tailwind looks for classes.

## Patterns

- A piece of `custom` receives everything in its props and knows nothing about Convex, Clerk or a section.
- Colors are variables of `globals.css`, used through their classes.
- A new look of a component is a variant of it, not classes repeated in each place.
