<h1 align="left">
  <img src="packages/assets/logo.webp" alt="Motakaro logo" width="60" align="absmiddle"> Motakaro
</h1>

> Business Infrastructure

[![License](https://img.shields.io/badge/License-MIT-3178C6.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-Language-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Bun](https://img.shields.io/badge/Bun-Runtime-EFEFEF?logo=bun&logoColor=white)](https://bun.sh)
[![Turborepo](https://img.shields.io/badge/Turborepo-Monorepo-EFEFEF?logo=turborepo&logoColor=white)](https://turbo.build)
[![Nextjs](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![Convex](https://img.shields.io/badge/Convex-Backend-EF4444?logo=convex&logoColor=white)](https://convex.dev)
[![Eve](https://img.shields.io/badge/Eve-Agents-000000)](https://eve.dev)
[![Trigger](https://img.shields.io/badge/Trigger.dev-BG%20Jobs-EF4444)](https://trigger.dev)
[![Clerk](https://img.shields.io/badge/Clerk-Auth-EF4444?logo=clerk&logoColor=white)](https://clerk.com)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-4-EFEFEF?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Shadcn](https://img.shields.io/badge/Shadcn-UI-EFEFEF?logo=shadcnui&logoColor=white)](https://ui.shadcn.com)
[![Sentry](https://img.shields.io/badge/Sentry-Monitoring-7C5CE0?logo=sentry&logoColor=white)](https://sentry.io)
[![Resend](https://img.shields.io/badge/Resend-Email-7C5CE0?logo=resend&logoColor=white)](https://resend.com)

---

## About

Motakaro turns market research into content and sales: it detects buying signals, produces C-level content for LinkedIn, runs ads and closes deals on top of them. Open-source (MIT), early stage, built as a Bun + Turborepo monorepo with apps for the public landing, the clients area and the admins area, plus dedicated AI agent instances.

## Features

- Landing with Cal.com embed for scheduling, at `motakaro.com`.
- Clients app (`app.motakaro.com`) and admins app (`admins.motakaro.com`), desktop-ready via Tauri wrappers.
- AI agents built with Eve (`eve-admins` and `eve-clients` instances) fed by Convex data.
- Background jobs with Trigger.dev, email with Resend, file storage in R2.

## Stack

- **TypeScript**: Type-safe JavaScript with static type checking.
- **Next.js**: Full-stack React framework for every app, with typed routes and server components.
- **Eve**: Vercel's AI agent framework, powering the dedicated agent apps.
- **Bun + Turborepo**: Fast runtime and monorepo orchestration with version catalogs.
- **Tailwind + Shadcn**: Utility-first styling with composable, accessible components.
- **Convex**: Reactive backend and single source of truth: database, identity, orgs and billing.
- **Clerk**: Authentication and user management across all the apps.
- **Trigger.dev**: Durable background jobs and long-running workflows.
- **Sentry**: Error tracking and performance monitoring for every app.

## Architecture

```
apps/
  landing        # public site, with its chatbot and bookings
  clients        # clients area, one Clerk organization per company
  admins         # internal area, to manage every organization
  eve-clients    # agent of the clients app
  eve-admins     # agent of the admins app
packages/
  backend        # Convex: schema, functions, webhooks and tests
  ui             # shadcn components and global styles
  ...            # features shared between apps: agents, meetings, render, tiptap, pdf...
```

- **Data**: apps read and write only through Convex. Admins use the plain functions (`list`, `update`), clients the ones prefixed with `client`, limited to their organization.
- **Identity**: admins and clients sign in to separate Clerk applications. Clerk owns users, organizations and billing, and its webhooks copy them to Convex.
- **Agents**: each app talks to its own Eve instance with the Clerk token of the user. Models run through OpenRouter. It works with the records of the app as that person, through the tools of `packages/records` and the sections of each agent in `agent/lib/records`.
- **Files**: stored in R2, in a public and a private bucket. Private files are served with links that expire.
- **Meetings**: booked in Cal.com, which sends every change to Convex through a webhook.
- **Deploys**: every push to `main` runs the tests in GitHub Actions and then deploys Convex, Trigger.dev and the five apps to Vercel.

## Getting Started

```bash
bun install        # install dependencies
bun dev            # run all apps in dev mode via Turborepo
```

Requires Bun 1.4.5 and Node 26.x.

---

## License

MIT © 2026 Jorge Cabrera. See [LICENSE](LICENSE) for details.
