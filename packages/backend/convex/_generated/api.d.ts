/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as access from "../access.js";
import type * as accounts from "../accounts.js";
import type * as admins from "../admins.js";
import type * as attachments from "../attachments.js";
import type * as auth from "../auth.js";
import type * as buckets from "../buckets.js";
import type * as calcom from "../calcom.js";
import type * as clerk from "../clerk.js";
import type * as clients from "../clients.js";
import type * as companies from "../companies.js";
import type * as conversations from "../conversations.js";
import type * as crm from "../crm.js";
import type * as crons from "../crons.js";
import type * as cursors from "../cursors.js";
import type * as derived from "../derived.js";
import type * as documents from "../documents.js";
import type * as env from "../env.js";
import type * as fullenrich from "../fullenrich.js";
import type * as functions from "../functions.js";
import type * as http from "../http.js";
import type * as http_calcom from "../http/calcom.js";
import type * as http_clerk from "../http/clerk.js";
import type * as http_fullenrich from "../http/fullenrich.js";
import type * as http_zernio from "../http/zernio.js";
import type * as invitations from "../invitations.js";
import type * as invoices from "../invoices.js";
import type * as meetings from "../meetings.js";
import type * as memberships from "../memberships.js";
import type * as migrations from "../migrations.js";
import type * as multimedia from "../multimedia.js";
import type * as notifications from "../notifications.js";
import type * as notifier from "../notifier.js";
import type * as organizations from "../organizations.js";
import type * as pages from "../pages.js";
import type * as people from "../people.js";
import type * as posts from "../posts.js";
import type * as prosemirror from "../prosemirror.js";
import type * as recordings from "../recordings.js";
import type * as records from "../records.js";
import type * as resources from "../resources.js";
import type * as signer from "../signer.js";
import type * as steps from "../steps.js";
import type * as tasks from "../tasks.js";
import type * as texts from "../texts.js";
import type * as threads from "../threads.js";
import type * as throttler from "../throttler.js";
import type * as uploads from "../uploads.js";
import type * as words from "../words.js";
import type * as workflows from "../workflows.js";
import type * as zernio from "../zernio.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  access: typeof access;
  accounts: typeof accounts;
  admins: typeof admins;
  attachments: typeof attachments;
  auth: typeof auth;
  buckets: typeof buckets;
  calcom: typeof calcom;
  clerk: typeof clerk;
  clients: typeof clients;
  companies: typeof companies;
  conversations: typeof conversations;
  crm: typeof crm;
  crons: typeof crons;
  cursors: typeof cursors;
  derived: typeof derived;
  documents: typeof documents;
  env: typeof env;
  fullenrich: typeof fullenrich;
  functions: typeof functions;
  http: typeof http;
  "http/calcom": typeof http_calcom;
  "http/clerk": typeof http_clerk;
  "http/fullenrich": typeof http_fullenrich;
  "http/zernio": typeof http_zernio;
  invitations: typeof invitations;
  invoices: typeof invoices;
  meetings: typeof meetings;
  memberships: typeof memberships;
  migrations: typeof migrations;
  multimedia: typeof multimedia;
  notifications: typeof notifications;
  notifier: typeof notifier;
  organizations: typeof organizations;
  pages: typeof pages;
  people: typeof people;
  posts: typeof posts;
  prosemirror: typeof prosemirror;
  recordings: typeof recordings;
  records: typeof records;
  resources: typeof resources;
  signer: typeof signer;
  steps: typeof steps;
  tasks: typeof tasks;
  texts: typeof texts;
  threads: typeof threads;
  throttler: typeof throttler;
  uploads: typeof uploads;
  words: typeof words;
  workflows: typeof workflows;
  zernio: typeof zernio;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {
  actionRetrier: import("@convex-dev/action-retrier/_generated/component.js").ComponentApi<"actionRetrier">;
  crons: import("@convex-dev/crons/_generated/component.js").ComponentApi<"crons">;
  firecrawl: import("@firecrawl/firecrawl-convex/_generated/component.js").ComponentApi<"firecrawl">;
  prosemirrorSync: import("@convex-dev/prosemirror-sync/_generated/component.js").ComponentApi<"prosemirrorSync">;
  r2: import("@convex-dev/r2/_generated/component.js").ComponentApi<"r2">;
  rateLimiter: import("@convex-dev/rate-limiter/_generated/component.js").ComponentApi<"rateLimiter">;
  resend: import("@convex-dev/resend/_generated/component.js").ComponentApi<"resend">;
  trigger: import("@trigger.dev/convex/_generated/component.js").ComponentApi<"trigger">;
};
