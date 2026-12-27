import { createClerkClient } from '@clerk/backend';
import type { AuthFn } from 'eve/channels/auth';

import { readTimeZone } from '@workspace/records/utils/dates';

import { env } from '@/env';

const origin = env.CORS_ORIGINS.split(',');

export const cors = {
  origin,
  methods: ['GET', 'POST'],
  allowHeaders: ['authorization', 'content-type', 'x-time-zone']
};

const clerk = createClerkClient({
  secretKey: env.CLERK_SECRET_KEY,
  publishableKey: env.CLERK_PUBLISHABLE_KEY
});

// Clerk Session Token
async function verifySession(request: Request) {
  const state = await clerk.authenticateRequest(request, { acceptsToken: 'session_token', authorizedParties: origin });
  return state.isAuthenticated ? state.toAuth() : null;
}

export const clerkAuth: AuthFn<Request> = async (request) => {
  const session = await verifySession(request);
  if (!session) return null;

  const { userId, sessionId } = session;

  return {
    authenticator: 'clerk',
    principalType: 'user',
    principalId: userId,
    attributes: { userId, sessionId, timeZone: readTimeZone(request.headers.get('x-time-zone')) }
  };
};

export async function requestToken(request: Request) {
  const session = await verifySession(request);
  return session?.getToken({ template: 'convex' });
}

export async function sessionToken(sessionId: string) {
  const { jwt } = await clerk.sessions.getToken(sessionId, 'convex');
  return jwt;
}

export async function describeAuthor(userId: string) {
  const { fullName, primaryEmailAddress } = await clerk.users.getUser(userId);
  return `${fullName} (${primaryEmailAddress?.emailAddress})`;
}
