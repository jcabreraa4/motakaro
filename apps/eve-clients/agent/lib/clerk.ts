import { createClerkClient } from '@clerk/backend';
import { decodeJwt } from '@clerk/backend/jwt';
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

  // Sessions Belong to One Organization
  const { userId, orgId, sessionId } = session;
  if (!orgId) return null;

  return {
    authenticator: 'clerk',
    principalType: 'user',
    principalId: `${orgId}:${userId}`,
    attributes: { userId, orgId, sessionId, timeZone: readTimeZone(request.headers.get('x-time-zone')) }
  };
};

export async function requestToken(request: Request) {
  const session = await verifySession(request);
  return session?.getToken({ template: 'convex' });
}

// The Session Follows the Organization That Is Open in the App
export async function sessionToken(sessionId: string, orgId: string) {
  const { jwt } = await clerk.sessions.getToken(sessionId, 'convex');
  if (decodeJwt(jwt).payload.org_id !== orgId) throw new Error('The user opened another organization');
  return jwt;
}

export async function describeAuthor(userId: string, organizationId: string) {
  const [user, organization] = await Promise.all([clerk.users.getUser(userId), clerk.organizations.getOrganization({ organizationId })]);
  return `${user.fullName} from ${organization.name}`;
}
