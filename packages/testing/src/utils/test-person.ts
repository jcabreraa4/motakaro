import { type ClerkClient, createClerkClient } from '@clerk/backend';
import { ConvexHttpClient } from 'convex/browser';

import { api } from '@workspace/backend/_generated/api';

const organization = { name: 'Motakaro Tests', slug: 'motakaro-tests' };

const tokenLife = 30 * 1000; // Clerk Gives One Minute

export interface PersonOptions {
  app: 'admins' | 'clients';
  secretKey: string;
  publishableKey: string;
  convexUrl: string;
  origin: string; // Written in Their Tokens
}

export type TestPerson = Awaited<ReturnType<typeof createPerson>>;

// Like a Browser
async function openSession({ publishableKey, origin }: PersonOptions, ticket: string, organizationId?: string) {
  const url = `https://${atob(publishableKey.split('_')[2]!).replace('$', '')}/v1`;

  async function post<Result>(path: string, browser = '', body: Record<string, string> = {}) {
    const response = await fetch(`${url}${path}?__clerk_db_jwt=${browser}`, { method: 'POST', headers: { origin }, body: new URLSearchParams(body) });
    if (!response.ok) throw new Error(`Clerk ${path}: ${response.status} ${await response.text()}`);
    return (await response.json()) as Result;
  }

  // Sign In
  const { id: browser } = await post<{ id: string }>('/dev_browser');
  const { response } = await post<{ response: { created_session_id: string } }>('/client/sign_ins', browser, { strategy: 'ticket', ticket });
  const session = `/client/sessions/${response.created_session_id}`;
  if (organizationId) await post(`${session}/touch`, browser, { active_organization_id: organizationId });

  // Return Tokens
  const saved = new Map<string, { jwt: string; expires: number }>();
  return async (template = '') => {
    const token = saved.get(template);
    if (token && token.expires > Date.now()) return token.jwt;

    const { jwt } = await post<{ jwt: string }>(`${session}/tokens${template && `/${template}`}`, browser);
    saved.set(template, { jwt, expires: Date.now() + tokenLife });
    return jwt;
  };
}

// Same One Always
async function findOrganization(clerk: ClerkClient) {
  const { data } = await clerk.organizations.getOrganizationList({ query: organization.slug });
  return data.find(({ slug }) => slug === organization.slug) ?? (await clerk.organizations.createOrganization(organization));
}

// Until the Webhook Arrives
async function retry<Result>(run: () => Promise<Result>, times = 30): Promise<Result> {
  try {
    return await run();
  } catch (error) {
    if (times === 0) throw error;
    await new Promise((resolve) => setTimeout(resolve, 500));
    return await retry(run, times - 1);
  }
}

// Real One in Development
export async function createPerson(options: PersonOptions) {
  const { app, secretKey, publishableKey, convexUrl } = options;
  if (!secretKey.startsWith('sk_test_')) throw new Error('Test people only exist in development');
  const clerk = createClerkClient({ secretKey, publishableKey });

  // Create Person
  const email = `test-${Date.now()}+clerk_test@example.com`; // Without Real Emails
  const password = crypto.randomUUID();
  const { id } = await clerk.users.createUser({ emailAddress: [email], firstName: 'Test', lastName: 'Person', password });
  const remove = async () => void (await clerk.users.deleteUser(id));

  try {
    // Join Organization
    const { id: organizationId } = app === 'clients' ? await findOrganization(clerk) : {};
    if (organizationId) await clerk.organizations.createOrganizationMembership({ organizationId, userId: id, role: 'org:member' });

    // Open Session
    const { token: ticket } = await clerk.signInTokens.createSignInToken({ userId: id, expiresInSeconds: 60 });
    const getToken = await openSession(options, ticket, organizationId);

    // Acts as the Person
    async function openConvex() {
      const convex = new ConvexHttpClient(convexUrl);
      convex.setAuth(await getToken('convex'));
      return convex;
    }

    // Skip Onboarding
    await retry(async () => await (await openConvex()).mutation(app === 'admins' ? api.admins.update : api.clients.clientUpdate, { onboarded: true }));
    return { app, id, email, password, getToken, openConvex, remove };
  } catch (error) {
    await remove();
    throw error;
  }
}
