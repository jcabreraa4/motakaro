import type { ConvexHttpClient } from 'convex/browser';

import { api } from '@workspace/backend/_generated/api';

// Allowed Without Asking
export async function getPermission(convex: ConvexHttpClient) {
  const admin = await convex.query(api.admins.get, {});
  return admin?.permission ?? 'ask';
}
