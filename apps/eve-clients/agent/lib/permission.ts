import type { ConvexHttpClient } from 'convex/browser';

import { api } from '@workspace/backend/_generated/api';

// What the Person Lets the Agent Do Without Asking
export async function getPermission(convex: ConvexHttpClient) {
  const client = await convex.query(api.clients.clientGet, {});
  return client?.permission ?? 'ask';
}
