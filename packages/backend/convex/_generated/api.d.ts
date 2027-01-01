/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as accounts from "../accounts.js";
import type * as admins from "../admins.js";
import type * as analytics from "../analytics.js";
import type * as attachments from "../attachments.js";
import type * as clients from "../clients.js";
import type * as companies from "../companies.js";
import type * as conversations from "../conversations.js";
import type * as crons from "../crons.js";
import type * as cursors from "../cursors.js";
import type * as documents from "../documents.js";
import type * as endpoints_calcom from "../endpoints/calcom.js";
import type * as endpoints_clerk from "../endpoints/clerk.js";
import type * as endpoints_fullenrich from "../endpoints/fullenrich.js";
import type * as endpoints_zernio from "../endpoints/zernio.js";
import type * as env from "../env.js";
import type * as functions from "../functions.js";
import type * as http from "../http.js";
import type * as invitations from "../invitations.js";
import type * as invoices from "../invoices.js";
import type * as meetings from "../meetings.js";
import type * as memberships from "../memberships.js";
import type * as migrations from "../migrations.js";
import type * as multimedia from "../multimedia.js";
import type * as notifications from "../notifications.js";
import type * as organizations from "../organizations.js";
import type * as people from "../people.js";
import type * as posts from "../posts.js";
import type * as prosemirror from "../prosemirror.js";
import type * as recordings from "../recordings.js";
import type * as resources from "../resources.js";
import type * as services_buckets from "../services/buckets.js";
import type * as services_calcom from "../services/calcom.js";
import type * as services_clerk from "../services/clerk.js";
import type * as services_fullenrich from "../services/fullenrich.js";
import type * as services_zernio from "../services/zernio.js";
import type * as stages from "../stages.js";
import type * as tasks from "../tasks.js";
import type * as texts from "../texts.js";
import type * as threads from "../threads.js";
import type * as throttler from "../throttler.js";
import type * as utils_access from "../utils/access.js";
import type * as utils_auth from "../utils/auth.js";
import type * as utils_crm from "../utils/crm.js";
import type * as utils_derived from "../utils/derived.js";
import type * as utils_jobs from "../utils/jobs.js";
import type * as utils_metrics from "../utils/metrics.js";
import type * as utils_notifier from "../utils/notifier.js";
import type * as utils_pages from "../utils/pages.js";
import type * as utils_records from "../utils/records.js";
import type * as utils_sections from "../utils/sections.js";
import type * as utils_signer from "../utils/signer.js";
import type * as utils_steps from "../utils/steps.js";
import type * as utils_uploads from "../utils/uploads.js";
import type * as utils_words from "../utils/words.js";
import type * as workflows_companies from "../workflows/companies.js";
import type * as workflows_invoices from "../workflows/invoices.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  accounts: typeof accounts;
  admins: typeof admins;
  analytics: typeof analytics;
  attachments: typeof attachments;
  clients: typeof clients;
  companies: typeof companies;
  conversations: typeof conversations;
  crons: typeof crons;
  cursors: typeof cursors;
  documents: typeof documents;
  "endpoints/calcom": typeof endpoints_calcom;
  "endpoints/clerk": typeof endpoints_clerk;
  "endpoints/fullenrich": typeof endpoints_fullenrich;
  "endpoints/zernio": typeof endpoints_zernio;
  env: typeof env;
  functions: typeof functions;
  http: typeof http;
  invitations: typeof invitations;
  invoices: typeof invoices;
  meetings: typeof meetings;
  memberships: typeof memberships;
  migrations: typeof migrations;
  multimedia: typeof multimedia;
  notifications: typeof notifications;
  organizations: typeof organizations;
  people: typeof people;
  posts: typeof posts;
  prosemirror: typeof prosemirror;
  recordings: typeof recordings;
  resources: typeof resources;
  "services/buckets": typeof services_buckets;
  "services/calcom": typeof services_calcom;
  "services/clerk": typeof services_clerk;
  "services/fullenrich": typeof services_fullenrich;
  "services/zernio": typeof services_zernio;
  stages: typeof stages;
  tasks: typeof tasks;
  texts: typeof texts;
  threads: typeof threads;
  throttler: typeof throttler;
  "utils/access": typeof utils_access;
  "utils/auth": typeof utils_auth;
  "utils/crm": typeof utils_crm;
  "utils/derived": typeof utils_derived;
  "utils/jobs": typeof utils_jobs;
  "utils/metrics": typeof utils_metrics;
  "utils/notifier": typeof utils_notifier;
  "utils/pages": typeof utils_pages;
  "utils/records": typeof utils_records;
  "utils/sections": typeof utils_sections;
  "utils/signer": typeof utils_signer;
  "utils/steps": typeof utils_steps;
  "utils/uploads": typeof utils_uploads;
  "utils/words": typeof utils_words;
  "workflows/companies": typeof workflows_companies;
  "workflows/invoices": typeof workflows_invoices;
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
