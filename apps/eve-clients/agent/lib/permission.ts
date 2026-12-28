import type { ConvexHttpClient } from 'convex/browser';

import { api } from '@workspace/backend/_generated/api';

// Allowed Without Asking
export async function getPermission(convex: ConvexHttpClient) {
  const client = await convex.query(api.clients.clientGet, {});
  return client?.permission ?? 'ask';
}
