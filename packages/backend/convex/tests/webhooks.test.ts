import { describe, expect, test } from 'vitest';

import { api, internal } from '../_generated/api';
import { asAdmin, asClient, createTestBackend, testEnv } from './test.setup';
import type { TestBackend } from './test.setup';

// Webhook Helpers

async function signCalcomPayload(body: string) {
  // Create Key
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', encoder.encode(testEnv.CALCOM_WEBHOOK_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);

  // Create Signature
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(body));

  // Return Signature
  return Array.from(new Uint8Array(signature))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

async function sendClerkEvent(t: TestBackend, event: object) {
  // Create Payload
  const body = JSON.stringify(event);
  const timestamp = Math.floor(Date.now() / 1000).toString();

  // Create Signature
  const secret = Uint8Array.from(atob(testEnv.CLERK_CLIENTS_WEBHOOK_SECRET.replace('whsec_', '')), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('raw', secret, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`msg_123.${timestamp}.${body}`));

  // Send Webhook
  return await t.fetch('/clerk-clients', {
    method: 'POST',
    headers: { 'svix-id': 'msg_123', 'svix-timestamp': timestamp, 'svix-signature': `v1,${btoa(String.fromCharCode(...new Uint8Array(signature)))}` },
    body
  });
}

// Webhook Tests

describe('Convex webhooks', () => {
  test('rejects a Cal.com request with an invalid signature', async () => {
    // Create Backend
    const t = createTestBackend();

    // Send Webhook
    const response = await t.fetch('/calcom-sync', {
      method: 'POST',
      headers: { 'X-Cal-Signature-256': 'invalid' },
      body: JSON.stringify({ triggerEvent: 'BOOKING_CREATED', payload: {} })
    });

    // Verify Response
    expect(response.status).toBe(401);
    await expect(response.text()).resolves.toBe('Invalid signature');
  });

  test('creates a meeting from a signed Cal.com booking event', async () => {
    // Create Backend
    const t = createTestBackend();

    // Create Payload
    const body = JSON.stringify({
      triggerEvent: 'BOOKING_CREATED',
      payload: {
        uid: 'booking_123',
        title: 'Discovery call',
        startTime: '2026-09-15T10:00:00.000Z',
        endTime: '2026-09-15T10:30:00.000Z',
        videoCallData: { url: 'https://meet.example.com/booking-123' },
        organizer: { email: 'admin@example.com' },
        attendees: [{ email: 'client@example.com' }],
        responses: {
          notes: { value: 'Discuss project goals' },
          website: { value: 'https://client.example.com' },
          attribution: { value: 'Referral' }
        }
      }
    });

    // Send Webhook
    const response = await t.fetch('/calcom-sync', {
      method: 'POST',
      headers: { 'X-Cal-Signature-256': await signCalcomPayload(body) },
      body
    });

    // Verify Response
    expect(response.status).toBe(200);

    // Verify Meeting
    await expect(asAdmin(t).query(api.meetings.get, { calcomId: 'booking_123' })).resolves.toMatchObject({
      name: 'Discovery call',
      link: 'https://meet.example.com/booking-123',
      organizer: 'admin@example.com',
      attendees: ['client@example.com'],
      status: 'scheduled',
      note: 'Discuss project goals'
    });
  });

  test.each(['/clerk-admins', '/clerk-clients'])('rejects %s requests without Svix headers', async (path) => {
    // Create Backend
    const t = createTestBackend();

    // Send Webhook
    const response = await t.fetch(path, {
      method: 'POST',
      body: JSON.stringify({ type: 'user.created', data: {} })
    });

    // Verify Response
    expect(response.status).toBe(400);
  });

  test('keeps only the pending Clerk invitations', async () => {
    // Create Backend
    const t = createTestBackend();

    // Create Organization
    await t.mutation(internal.organizations.internalUpsert, { clerkId: 'org_a', name: 'Org A', slug: 'org-a', logo: '' });
    const organizationId = await t.run(async (ctx) => (await ctx.db.query('organizations').first())!._id);
    const list = () => asAdmin(t).query(api.invitations.list, { organizationId });

    // Send Webhooks
    const data = { email_address: 'client@example.com', role: 'org:admin', organization_id: 'org_a' };
    const expires = Date.now() + 60_000;
    await sendClerkEvent(t, { type: 'organizationInvitation.created', data: { ...data, id: 'inv_accepted', expires_at: expires } });
    await sendClerkEvent(t, { type: 'organizationInvitation.created', data: { ...data, id: 'inv_revoked', expires_at: expires } });
    await sendClerkEvent(t, { type: 'organizationInvitation.created', data: { ...data, id: 'inv_expired', expires_at: 1 } });

    // Verify Pending
    const invitations = await list();
    expect(invitations.map((invitation) => invitation.clerkId).sort()).toEqual(['inv_accepted', 'inv_revoked']);
    expect(invitations[0]).toMatchObject({ email: 'client@example.com', role: 'org:admin', expires });

    // Verify Removed
    await sendClerkEvent(t, { type: 'organizationInvitation.accepted', data: { ...data, id: 'inv_accepted' } });
    await sendClerkEvent(t, { type: 'organizationInvitation.revoked', data: { ...data, id: 'inv_revoked' } });
    await expect(list()).resolves.toEqual([]);

    // Remove Organization
    await t.mutation(internal.organizations.internalRemove, { clerkId: 'org_a' });
    await expect(t.run((ctx) => ctx.db.query('invitations').collect())).resolves.toEqual([]);
  });

  test('creates one invoice per paid Clerk payment', async () => {
    // Create Backend
    const t = createTestBackend();
    await t.mutation(internal.organizations.internalUpsert, { clerkId: 'org_123', name: 'Organization', slug: 'organization', logo: '' });

    // Create Payment
    const payment = (status: string) => ({
      type: 'paymentAttempt.updated',
      data: { id: 'payment_123', status, payer: { organization_id: 'org_123' }, totals: { grand_total: { amount: 95000, currency: 'USD' } }, subscription_items: [{ plan: { name: 'Rollout', slug: 'rollout' } }] }
    });

    // Ignore Failed Payment
    expect((await sendClerkEvent(t, payment('failed'))).status).toBe(200);
    await expect(asAdmin(t).query(api.invoices.list, {})).resolves.toEqual([]);

    // Ignore Repeated Webhook
    expect((await sendClerkEvent(t, payment('paid'))).status).toBe(200);
    expect((await sendClerkEvent(t, payment('paid'))).status).toBe(200);

    // Verify Invoice
    const invoices = await asAdmin(t).query(api.invoices.list, {});
    expect(invoices).toHaveLength(1);
    expect(invoices[0]).toMatchObject({ name: 'Rollout Plan', amount: 950, clerkId: 'payment_123' });

    // Update Invoice
    const { _id: id } = invoices[0]!;
    await expect(asClient(t).mutation(api.invoices.update, { id, starred: true })).rejects.toThrow('Unauthorized');
    await asAdmin(t).mutation(api.invoices.update, { id, starred: true });
    await expect(asAdmin(t).query(api.invoices.get, { id })).resolves.toMatchObject({ starred: true, note: '', amount: 950 });
  });
});
