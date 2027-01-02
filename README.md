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

Motakaro is a B2B agency that creates content and ads, detects who is ready to buy and turns it into sales. This monorepo is the platform where its team and its clients work together, with an AI agent on each side. Open-source (MIT) and at an early stage.

## Features

- **Landing** (`motakaro.com`): explains the service, books the first call and answers questions with a chatbot.
- **Clients** (`app.motakaro.com`): each organization follows the work and shares it with the team.
- **Admins** (`admins.motakaro.com`): the team manages its own work and the one of every organization.
- **Shared work**: tasks, meetings with recordings and transcripts, files, documents edited live, LinkedIn and X posts with their preview, prospects and companies, with the analytics of the pipeline. Everything is found from one search.
- **Agents**: they find, create and change those records from the chat, with the permission that each person gives them. The team also writes to its own from Telegram.
- **Desktop**: both apps also install on the computer with Tauri.

## Stack

- **TypeScript**: one language in all the code, from the database to the interface.
- **Bun + Turborepo**: package manager, runtime and tasks of the monorepo.
- **Next.js**: the landing and the two apps.
- **Tailwind + Shadcn**: styles and components, shared in `packages/ui`.
- **Convex**: database and server functions, updated in real time.
- **Clerk**: users, organizations and billing.
- **Eve + OpenRouter**: the agents and the models they use.
- **Trigger.dev**: work that is too long for Convex, like saving a recording.
- **Remotion + Vercel Sandbox**: videos made with code, created in a machine that exists only for a minute.
- **Cloudflare R2**: files.
- **Sentry**: errors and performance.

These services do one job each: **Cal.com** (meetings), **Zernio** (posts), **FullEnrich** (contact data), **Firecrawl** (web pages) and **Resend** (email).

## Architecture

```
apps/
  landing        # public website
  clients        # app of the organizations
  admins         # app of the Motakaro team
  eve-clients    # agent of the clients app
  eve-admins     # agent of the admins app
packages/
  backend        # Convex: database, functions and webhooks
  trigger        # background tasks
  ui             # components and styles without a topic
  layout         # pieces of the pages of both apps
  records        # tools of the agents
  videos         # scenes of the videos that the agent creates
  testing        # evals of the agents and E2E of the apps
  ...            # one package per topic: meetings, documents, crm, publishing...
```

- **Data**: every record is in Convex. Admins reach every record, and clients only the visible ones of their organization.
- **Identity**: admins and clients sign in to separate Clerk applications, which are copied to Convex with webhooks.
- **Agents**: each app has its own, and it acts as the person who writes, with the same access.
- **Files**: kept in a public and a private bucket. The links of the private ones expire.
- **Services**: Convex sends them the changes, and their webhooks bring back what happens there.
- **Deploys**: every push to `main` runs the tests and deploys the apps, Convex and Trigger.dev. The new apps go live at the end, when everything else is ready.

## Getting Started

Requires Bun 1.4.5 and Node 26.x. Each app and `packages/backend` have a `.env.example` to copy as `.env.local` and fill. The variables of the backend also go in its Convex deployment, where the functions read them.

```bash
bun install        # install the dependencies
bun dev            # run everything in development
bun run test       # test the functions
bun run eval       # test the agents with the real model
bun run e2e        # test the apps in a browser
```

| App           | Port |
| ------------- | ---- |
| `landing`     | 3000 |
| `clients`     | 3001 |
| `admins`      | 3002 |
| `eve-clients` | 3003 |
| `eve-admins`  | 3004 |

The rules of the code are in [AGENTS.md](AGENTS.md), and each app and package adds its own.

---

## License

MIT © 2026 Jorge Cabrera. See [LICENSE](LICENSE) for details.
