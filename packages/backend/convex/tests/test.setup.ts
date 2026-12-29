/// <reference types="vite/client" />
import actionRetrier from '@convex-dev/action-retrier/test';
import prosemirrorSync from '@convex-dev/prosemirror-sync/test';
import r2 from '@convex-dev/r2/test';
import rateLimiter from '@convex-dev/rate-limiter/test';
import { convexTest } from 'convex-test';
import { vi } from 'vitest';

import { internal } from '../_generated/api';
import schema from '../schema';

// Test Environment

export const testEnv = {
  // Clerk
  CLERK_ADMINS_JWT_DOMAIN: 'https://admins.test.clerk.accounts.dev',
  CLERK_ADMINS_WEBHOOK_SECRET: 'whsec_YWRtaW5zX3Rlc3Q=',

  CLERK_CLIENTS_SECRET_KEY: 'sk_test_clients',
  CLERK_CLIENTS_JWT_DOMAIN: 'https://clients.test.clerk.accounts.dev',
  CLERK_CLIENTS_WEBHOOK_SECRET: 'whsec_Y2xpZW50c190ZXN0',

  // Calcom
  CALCOM_API_KEY: 'calcom_test_key',
  CALCOM_WEBHOOK_SECRET: 'calcom_test_secret',

  // Zernio
  ZERNIO_API_KEY: 'zernio_test_key',
  ZERNIO_WEBHOOK_SECRET: 'whsec_emVybmlvX3Rlc3Q=',

  // Landing
  LANDING_SECRET_KEY: 'landing_test_key',

  // FullEnrich
  FULLENRICH_API_KEY: 'fullenrich_test_key',

  // OpenRouter
  OPENROUTER_API_KEY: 'openrouter_test_key',

  // Resend
  RESEND_API_KEY: 'resend_test_key',

  // Trigger
  TRIGGER_SECRET_KEY: 'trigger_test_key',

  // Cloudflare
  R2_TOKEN: 'r2_test_token',
  R2_ACCESS_KEY_ID: 'r2_test_access_key',
  R2_SECRET_ACCESS_KEY: 'r2_test_secret_key',
  R2_ENDPOINT: 'https://r2.test',
  R2_PUBLIC_BUCKET: 'public-test',
  R2_PUBLIC_DOMAIN: 'https://assets.test',
  R2_PRIVATE_BUCKET: 'private-test'
};

Object.entries(testEnv).forEach(([key, value]) => vi.stubEnv(key, value));

// Test Backend

const modules = import.meta.glob(['../**/*.{ts,js}', '!../tests/**', '!../**/*.d.ts']);

export function createTestBackend() {
  const t = convexTest({ schema, modules, transactionLimits: true });

  // Register Components
  actionRetrier.register(t);
  prosemirrorSync.register(t);
  rateLimiter.register(t);
  r2.register({
    ...t,
    // Nest Retrier Under R2
    registerComponent: (name, ...args) => t.registerComponent(name === 'actionRetrier' ? 'r2/actionRetrier' : name, ...args)
  });

  // Return Backend
  return t;
}

export type TestBackend = ReturnType<typeof createTestBackend>;

// Test Identities

export function asAdmin(t: TestBackend, subject = 'admin_123') {
  return t.withIdentity({
    issuer: testEnv.CLERK_ADMINS_JWT_DOMAIN,
    subject
  });
}

export function asClient(t: TestBackend, subject = 'client_123', organization = 'org_a') {
  return t.withIdentity({
    issuer: testEnv.CLERK_CLIENTS_JWT_DOMAIN,
    subject,
    org_id: organization
  });
}

// Derive Seeded Records

export async function deriveRecords(t: TestBackend) {
  vi.useFakeTimers();
  await t.mutation(internal.migrations.internalDerive, {});
  await t.finishAllScheduledFunctions(vi.runAllTimers);
  vi.useRealTimers();
}

// First Part of Any List

export const firstPage = { search: '', paginationOpts: { numItems: 50, cursor: null } };
