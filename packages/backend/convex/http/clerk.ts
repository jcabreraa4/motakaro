import { type UserJSON, type WebhookEvent, createClerkClient } from '@clerk/backend';
import { Infer } from 'convex/values';

import { internal } from '../_generated/api';
import { httpAction } from '../_generated/server';
import { env } from '../env';
import { membershipsRole, organizationsPlan } from '../schema';

type MembershipsRole = Infer<typeof membershipsRole>;
type OrganizationsPlan = Infer<typeof organizationsPlan>;
type ClerkWebhookType = 'admins' | 'clients';

// The First Email Is Not Always the Primary One
function obtainEmail(user: UserJSON) {
  const email = user.email_addresses.find((email) => email.id === user.primary_email_address_id);
  return (email ?? user.email_addresses[0]!).email_address;
}

// Clerk Admins (/clerk-admins)

export const clerkAdmins = httpAction(async (ctx, request) => {
  // Verify Request
  const event = await validateRequest({ request, webhook: 'admins' });
  if (!event) return new Response('Error occurred', { status: 400 });

  // User Events
  if (event.type === 'user.created' || event.type === 'user.updated') {
    // Upsert Admin
    await ctx.runMutation(internal.admins.internalUpsert, {
      email: obtainEmail(event.data),
      name: event.data.first_name ?? '',
      surname: event.data.last_name ?? '',
      avatar: event.data.image_url ?? '',
      clerkId: event.data.id
    });
  } else if (event.type === 'user.deleted') {
    // Remove Admin
    await ctx.runMutation(internal.admins.internalRemove, {
      clerkId: event.data.id!
    });
  }

  // Return Success
  return new Response(null, { status: 200 });
});

// Clerk Clients (/clerk-clients)

export const clerkClients = httpAction(async (ctx, request) => {
  // Verify Request
  const event = await validateRequest({ request, webhook: 'clients' });
  if (!event) return new Response('Error occurred', { status: 400 });

  // User Events
  if (event.type === 'user.created' || event.type === 'user.updated') {
    // Upsert Client
    await ctx.runMutation(internal.clients.internalUpsert, {
      email: obtainEmail(event.data),
      name: event.data.first_name ?? '',
      surname: event.data.last_name ?? '',
      avatar: event.data.image_url ?? '',
      clerkId: event.data.id
    });
  } else if (event.type === 'user.deleted') {
    // Remove Client
    await ctx.runMutation(internal.clients.internalRemove, {
      clerkId: event.data.id!
    });
  }

  // Organization Events
  if (event.type === 'organization.created' || event.type === 'organization.updated') {
    // Disable Delete
    if (event.type === 'organization.created') {
      await ctx.runAction(internal.organizations.internalDisable, {
        clerkId: event.data.id
      });
    }

    // Upsert Organization
    await ctx.runMutation(internal.organizations.internalUpsert, {
      clerkId: event.data.id,
      name: event.data.name,
      slug: event.data.slug,
      logo: event.data.image_url ?? ''
    });
  } else if (event.type === 'organization.deleted') {
    // Remove Organization
    await ctx.runMutation(internal.organizations.internalRemove, {
      clerkId: event.data.id!
    });
  }

  // Membership Events
  if (event.type === 'organizationMembership.created' || event.type === 'organizationMembership.updated') {
    // Upsert Membership
    await ctx.runMutation(internal.memberships.internalUpsert, {
      role: event.data.role as MembershipsRole,
      clientClerkId: event.data.public_user_data.user_id,
      organizationClerkId: event.data.organization.id
    });
  } else if (event.type === 'organizationMembership.deleted') {
    // Remove Membership
    await ctx.runMutation(internal.memberships.internalRemove, {
      clientClerkId: event.data.public_user_data.user_id,
      organizationClerkId: event.data.organization.id
    });
  }

  // Invitation Events
  if (event.type === 'organizationInvitation.created') {
    // Upsert Invitation
    await ctx.runMutation(internal.invitations.internalUpsert, {
      clerkId: event.data.id,
      email: event.data.email_address,
      role: event.data.role as MembershipsRole,
      expires: event.data.expires_at,
      organizationClerkId: event.data.organization_id
    });
  } else if (event.type === 'organizationInvitation.accepted' || event.type === 'organizationInvitation.revoked') {
    // Remove Invitation
    await ctx.runMutation(internal.invitations.internalRemove, {
      clerkId: event.data.id
    });
  }

  // Billing Events
  if (event.type === 'subscriptionItem.active') {
    // Obtain ID
    const clerkId = event.data.payer?.organization_id;
    if (!clerkId) return new Response(null, { status: 200 });

    const plan = event.data.plan?.slug as OrganizationsPlan;

    // Update Organization
    await ctx.runMutation(internal.organizations.internalUpdate, {
      plan: plan,
      clerkId: clerkId
    });
  } else if (event.type === 'subscriptionItem.canceled') {
    // Obtain ID
    const clerkId = event.data.payer?.organization_id;
    if (!clerkId) return new Response(null, { status: 200 });

    // Ignore Downgrades, Only a Cancellation Goes Back to the Free Plan
    const clerk = createClerkClient({ secretKey: env.CLERK_CLIENTS_SECRET_KEY });
    const { subscriptionItems } = await clerk.billing.getOrganizationBillingSubscription(clerkId);
    if (!subscriptionItems.some((item) => item.plan?.slug === 'inactive')) return new Response(null, { status: 200 });

    // Notify Cancellation
    await ctx.runMutation(internal.organizations.internalCancel, { clerkId });
  } else if (event.type === 'paymentAttempt.updated' && event.data.status === 'failed' && event.data.charge_type === 'recurring') {
    // The Checkout Already Shows Its Own Failures
    const organizationClerkId = event.data.payer.organization_id;
    if (!organizationClerkId) return new Response(null, { status: 200 });

    // Notify Failure
    await ctx.runMutation(internal.invoices.internalFail, {
      name: `${event.data.subscription_items[0]?.plan?.name ?? 'Subscription'} Plan`,
      organizationClerkId
    });
  } else if ((event.type === 'paymentAttempt.created' || event.type === 'paymentAttempt.updated') && event.data.status === 'paid') {
    // Obtain ID
    const organizationClerkId = event.data.payer.organization_id;
    if (!organizationClerkId) return new Response(null, { status: 200 });

    // Create Invoice
    await ctx.runMutation(internal.invoices.internalCreate, {
      clerkId: event.data.id,
      name: `${event.data.subscription_items[0]?.plan?.name ?? 'Subscription'} Plan`,
      amount: event.data.totals.grand_total.amount / 100, // Clerk sends cents
      organizationClerkId
    });
  }

  // Return Success
  return new Response(null, { status: 200 });
});

// Clerk Request Validator (Svix Signature, Web Crypto)

interface ValidateRequestProps {
  request: Request;
  webhook: ClerkWebhookType;
}

async function validateRequest({ request, webhook }: ValidateRequestProps): Promise<WebhookEvent | null> {
  try {
    // Obtain Payload
    const payload = await request.text();

    // Verify Headers
    const svixId = request.headers.get('svix-id');
    const svixTimestamp = request.headers.get('svix-timestamp');
    const svixSignature = request.headers.get('svix-signature');
    if (!svixId || !svixTimestamp || !svixSignature) return null;

    // Check Timestamp (5 Min)
    const diff = Math.abs(Date.now() / 1000 - Number(svixTimestamp));
    if (!(diff <= 300)) return null;

    // Obtain Secret
    const secret = webhook === 'admins' ? env.CLERK_ADMINS_WEBHOOK_SECRET : env.CLERK_CLIENTS_WEBHOOK_SECRET;
    const raw = Uint8Array.from(atob(secret.replace('whsec_', '')), (c) => c.charCodeAt(0));
    const key = await crypto.subtle.importKey('raw', raw, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);

    // Compute Signature
    const signed = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`${svixId}.${svixTimestamp}.${payload}`));
    const expected = btoa(String.fromCharCode(...new Uint8Array(signed)));

    // Compare Signatures
    const received = svixSignature.split(' ').map((s) => s.split(',')[1]);
    if (!received.includes(expected)) return null;

    return JSON.parse(payload) as WebhookEvent;
  } catch {
    return null;
  }
}
