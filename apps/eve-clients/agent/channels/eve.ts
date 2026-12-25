import { createClerkClient } from '@clerk/backend';
import { ConvexHttpClient } from 'convex/browser';
import { type AuthFn, localDev, vercelOidc } from 'eve/channels/auth';
import { type EveSessionAccess, eveChannel } from 'eve/channels/eve';

import { api } from '@workspace/backend/_generated/api';

import { env } from '@/env';

const origin = env.CORS_ORIGINS.split(',');

const clerk = createClerkClient({
  secretKey: env.CLERK_SECRET_KEY,
  publishableKey: env.CLERK_PUBLISHABLE_KEY
});

// Clerk Session Token
async function verifySession(request: Request) {
  const state = await clerk.authenticateRequest(request, { acceptsToken: 'session_token', authorizedParties: origin });
  return state.isAuthenticated ? state.toAuth() : null;
}

const clerkAuth: AuthFn<Request> = async (request) => {
  const session = await verifySession(request);
  if (!session) return null;

  // Sessions Belong to One Organization
  const { userId, orgId } = session;
  if (!orgId) return null;

  return {
    authenticator: 'clerk',
    principalType: 'user',
    principalId: `${orgId}:${userId}`,
    attributes: { userId, orgId }
  };
};

// Shared Threads Are Open to the Whole Organization
const sharedAccess: EveSessionAccess = async (_, { sessionId, request }) => {
  const session = await verifySession(request);
  const token = await session?.getToken({ template: 'convex' });
  if (!token) return false;

  const convex = new ConvexHttpClient(env.CONVEX_URL);
  convex.setAuth(token);

  const thread = await convex.query(api.threads.get, { sessionId });
  return !!thread;
};

export default eveChannel({
  auth: [
    // Auth Provider
    clerkAuth,
    // TUI and Vercel
    vercelOidc(),
    // Dev Localhost
    localDev()
  ],
  sessionAccess: sharedAccess,
  cors: {
    origin,
    methods: ['GET', 'POST'],
    allowHeaders: ['authorization', 'content-type']
  }
});
