import { createClerkClient } from '@clerk/backend';
import { type AuthFn, localDev, vercelOidc } from 'eve/channels/auth';
import { eveChannel } from 'eve/channels/eve';

import { env } from '@/env';

const origin = env.CORS_ORIGINS.split(',');

const clerk = createClerkClient({
  secretKey: env.CLERK_SECRET_KEY,
  publishableKey: env.CLERK_PUBLISHABLE_KEY
});

// Clerk Session Token
const clerkAuth: AuthFn<Request> = async (request) => {
  const state = await clerk.authenticateRequest(request, { acceptsToken: 'session_token', authorizedParties: origin });
  if (!state.isAuthenticated) return null;

  // Sessions Belong to One Organization
  const { userId, orgId } = state.toAuth();
  if (!orgId) return null;

  return {
    authenticator: 'clerk',
    principalType: 'user',
    principalId: `${orgId}:${userId}`,
    attributes: { userId, orgId }
  };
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
  cors: {
    origin,
    methods: ['GET', 'POST'],
    allowHeaders: ['authorization', 'content-type']
  }
});
