# Packages > Auth

The access of the people of `admins` and `clients`: the sign in and sign up pages, which are ours, and the dialogs of the account and the organization, which are from Clerk.

## Patterns

- `useAccount` opens the dialogs of Clerk, and `clerk-appearance.ts` is the only place with their style. It uses the colors of the app through its classes, never copied, so both change together.
- What Clerk does not have goes in a section of its dialog, like `AccountContact`, made with `AccountSection` and `AccountRow`, with the look of its own ones and without opening other dialogs inside.
