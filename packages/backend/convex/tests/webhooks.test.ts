import { Trigger } from '@trigger.dev/convex';
import { afterEach, describe, expect, test, vi } from 'vitest';

import { api, internal } from '../_generated/api';
import { createToken } from '../utils/signer';
import { asAdmin, asClient, createTestBackend, firstPage, testEnv } from './test.setup';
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

interface ClerkOptions {
  app?: 'admins' | 'clients';
  secret?: string;
  sent?: number;
}

async function sendClerkEvent(t: TestBackend, event: object, { app = 'clients', secret = app === 'admins' ? testEnv.CLERK_ADMINS_WEBHOOK_SECRET : testEnv.CLERK_CLIENTS_WEBHOOK_SECRET, sent = Date.now() }: ClerkOptions = {}) {
  // Create Payload
  const body = JSON.stringify(event);
  const timestamp = Math.floor(sent / 1000).toString();

  // Create Signature
  const raw = Uint8Array.from(atob(secret.replace('whsec_', '')), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('raw', raw, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`msg_123.${timestamp}.${body}`));

  // Send Webhook
  return await t.fetch(`/clerk-${app}`, {
    method: 'POST',
    headers: { 'svix-id': 'msg_123', 'svix-timestamp': timestamp, 'svix-signature': `v1,${btoa(String.fromCharCode(...new Uint8Array(signature)))}` },
    body
  });
}

async function sendCalcomEvent(t: TestBackend, triggerEvent: string, payload: object) {
  const body = JSON.stringify({ triggerEvent, payload });
  return await t.fetch('/calcom-sync', { method: 'POST', headers: { 'X-Cal-Signature-256': await signCalcomPayload(body) }, body });
}

// Newest Last
async function listNotifications(t: TestBackend) {
  return await t.run(async (ctx) => {
    const notifications = await ctx.db.query('notifications').collect();
    return await Promise.all(notifications.map(async ({ name, content, starred, link, organizationId }) => ({ name, content, starred, link, to: organizationId ? (await ctx.db.get(organizationId))!.clerkId : 'motakaro' })));
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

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
        attendees: [{ name: 'Ana Pérez Gil', email: 'Client@example.com' }],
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
      attendees: ['Client@example.com'],
      status: 'scheduled',
      note: '',
      message: 'Discuss project goals'
    });

    // Verify Prospect
    const again = body.replace('booking_123', 'booking_456');
    await t.fetch('/calcom-sync', { method: 'POST', headers: { 'X-Cal-Signature-256': await signCalcomPayload(again) }, body: again });
    await expect(t.run((ctx) => ctx.db.query('people').collect())).resolves.toMatchObject([{ name: 'Ana', surname: 'Pérez Gil', email: 'client@example.com', status: 'meeting' }]);
  });

  test('keeps the new time and link of a rescheduled meeting', async () => {
    // Create Backend
    const t = createTestBackend();

    // Send Webhooks
    const booking = (uid: string, day: string) => ({ uid, title: 'Client Call', startTime: `${day}T10:00:00.000Z`, endTime: `${day}T10:30:00.000Z`, organizer: { email: 'admin@example.com' }, attendees: [{ email: 'client@example.com' }], metadata: { videoCallUrl: `https://meet.example.com/${uid}` } });
    for (const event of [
      { triggerEvent: 'BOOKING_CREATED', payload: booking('old', '2026-09-15') },
      { triggerEvent: 'BOOKING_RESCHEDULED', payload: { ...booking('new', '2026-09-16'), rescheduleUid: 'old' } }
    ]) {
      const body = JSON.stringify(event);
      const response = await t.fetch('/calcom-sync', { method: 'POST', headers: { 'X-Cal-Signature-256': await signCalcomPayload(body) }, body });
      expect(response.status).toBe(200);
    }

    // Verify Meetings
    const meetings = await asAdmin(t).query(api.meetings.list, {});
    expect(meetings).toHaveLength(1);
    expect(meetings[0]).toMatchObject({ calcomId: 'new', link: 'https://meet.example.com/new', start: Date.parse('2026-09-16T10:00:00.000Z') });
  });

  test('keeps the name that the team gives to a meeting', async () => {
    // Create Meeting
    const t = createTestBackend();
    const booking = { uid: 'booking_123', title: 'Client Call', startTime: '2026-09-15T10:00:00.000Z', endTime: '2026-09-15T10:30:00.000Z', organizer: { email: 'admin@example.com' }, attendees: [{ email: 'client@example.com' }] };
    await sendCalcomEvent(t, 'BOOKING_CREATED', booking);

    // Update Name
    const [meeting] = await asAdmin(t).query(api.meetings.list, {});
    await asAdmin(t).mutation(api.meetings.update, { id: meeting!._id, name: 'Campaign Review' });

    // Repeat Events
    await sendCalcomEvent(t, 'BOOKING_CREATED', booking);
    await sendCalcomEvent(t, 'BOOKING_RESCHEDULED', { ...booking, uid: 'booking_456', rescheduleUid: 'booking_123' });

    // Verify Name
    const meetings = await asAdmin(t).query(api.meetings.list, {});
    expect(meetings).toHaveLength(1);
    expect(meetings[0]).toMatchObject({ calcomId: 'booking_456', name: 'Campaign Review' });
  });

  test('saves the recordings of a meeting only for its organization', async () => {
    // Create Backend
    const t = createTestBackend();
    const [organizationId, otherId] = await t.run((ctx) => Promise.all(['org_a', 'org_b'].map((clerkId) => ctx.db.insert('organizations', { clerkId, name: clerkId, slug: clerkId, logo: '', plan: 'inactive', onboarded: true, starred: false, updated: 1 }))));
    const meetingId = await t.run((ctx) => ctx.db.insert('meetings', { calcomId: 'booking_123', name: 'Client Call', note: '', start: 1, end: 2, organizer: 'admin@example.com', attendees: [], status: 'finished', starred: false, updated: 1, organizationId }));

    // Send Webhook
    const run = vi.spyOn(Trigger.prototype, 'trigger').mockResolvedValue('run_123');
    const response = await sendCalcomEvent(t, 'RECORDING_READY', { uid: 'booking_123', downloadLink: 'https://cal.example.com/recording' });
    expect(response.status).toBe(200);

    // Verify Task
    const [, task, payload, options] = run.mock.lastCall!;
    expect(task).toBe('save-recording');
    expect(payload).toMatchObject({ meetingId, sourceUrl: 'https://cal.example.com/recording' });
    expect(options).toEqual({ idempotencyKey: 'https://cal.example.com/recording' });

    // Complete Tasks
    const complete = (status: string, key: string) => t.mutation(internal.recordings.internalCreate, { run: { id: key, taskId: task, status, syncStatus: 'complete', output: { meetingId, key, type: 'video/mp4', size: 100 }, createdAt: 1, updatedAt: 1 } });
    await complete('FAILED', 'failed');
    await complete('COMPLETED', payload.key);

    // Verify Recordings
    const admin = await asAdmin(t).query(api.meetings.get, { id: meetingId });
    expect(admin?.recordings).toEqual([expect.stringContaining(payload.key)]);
    await expect(asClient(t).query(api.meetings.clientGet, { id: meetingId })).resolves.toMatchObject({ recordings: admin!.recordings });

    // Verify Access
    const file = await t.run(async (ctx) => (await ctx.db.query('multimedia').first())!);
    expect(file).toMatchObject({ name: 'Client Call', kind: 'video', library: false, organizationId });
    await expect(asClient(t).query(api.multimedia.clientOpen, { id: file._id })).resolves.toContain(payload.key);
    await t.run((ctx) => ctx.db.patch(meetingId, { organizationId: otherId }));
    await expect(asClient(t).query(api.multimedia.clientOpen, { id: file._id })).resolves.toBeNull();
    await expect(asClient(t).query(api.meetings.clientGet, { id: meetingId })).resolves.toBeNull();
  });

  test('keeps the transcripts of a meeting once and only in its page', async () => {
    // Create Backend
    const t = createTestBackend();
    const id = await t.run((ctx) => ctx.db.insert('meetings', { calcomId: 'booking_123', name: 'Client Call', note: '', start: 1, end: 2, organizer: 'admin@example.com', attendees: [], status: 'finished', starred: false, updated: 1 }));

    // Send Webhooks
    vi.stubGlobal('fetch', async (url: string) => new Response(`Text of ${url}\n`));
    const send = (links: { format: string; link: string }[]) => sendCalcomEvent(t, 'RECORDING_TRANSCRIPTION_GENERATED', { uid: 'booking_123', downloadLinks: { transcription: links } });
    for (const links of [
      [
        { format: 'json', link: 'json' },
        { format: 'txt', link: 'first' }
      ],
      [{ format: 'txt', link: 'first' }],
      [{ format: 'vtt', link: 'second' }],
      []
    ])
      expect((await send(links)).status).toBe(200);

    // Verify Transcript
    await expect(asAdmin(t).query(api.meetings.get, { id })).resolves.toMatchObject({ transcript: 'Text of first\n\nText of second' });
    const { page } = await asAdmin(t).query(api.meetings.browse, firstPage);
    expect(page).toHaveLength(1);
    expect(page[0]).not.toHaveProperty('transcript');
  });

  test('assigns a meeting to an organization only with its signed token', async () => {
    // Create Backend
    const t = createTestBackend();

    // Create Organizations
    const [organizationId, otherId] = await t.run((ctx) => Promise.all(['org_a', 'org_b'].map((clerkId) => ctx.db.insert('organizations', { clerkId, name: clerkId, slug: clerkId, logo: '', plan: 'inactive', onboarded: true, starred: false, updated: 1 }))));

    // Create Token
    const token = await createToken(organizationId!);

    // Send Webhooks
    for (const [uid, organization] of [
      ['client', token],
      ['unsigned', organizationId],
      ['forged', token.replace(organizationId!, otherId!)],
      ['landing', undefined]
    ]) {
      const body = JSON.stringify({
        triggerEvent: 'BOOKING_CREATED',
        payload: { uid, title: uid, startTime: '2026-09-15T10:00:00.000Z', endTime: '2026-09-15T10:30:00.000Z', organizer: { email: 'admin@example.com' }, attendees: [{ email: 'client@example.com' }], metadata: { organization } }
      });
      const response = await t.fetch('/calcom-sync', { method: 'POST', headers: { 'X-Cal-Signature-256': await signCalcomPayload(body) }, body });
      expect(response.status).toBe(200);
    }

    // Verify Meetings
    const list = async (args: { organizationId?: typeof organizationId }) => (await asAdmin(t).query(api.meetings.list, args)).map((meeting) => meeting.name).sort();
    await expect(list({})).resolves.toEqual(['client', 'forged', 'landing', 'unsigned']);
    await expect(list({ organizationId })).resolves.toEqual(['client']);
    await expect(list({ organizationId: otherId })).resolves.toEqual([]);

    // Verify Changes
    const [client, landing] = await Promise.all(['client', 'landing'].map(async (calcomId) => (await asAdmin(t).query(api.meetings.get, { calcomId }))!._id));
    await expect(asClient(t).mutation(api.meetings.update, { id: client!, note: 'Hacked' })).rejects.toThrow('Unauthorized');
    await asAdmin(t).mutation(api.meetings.update, { id: client!, organizationId: null });
    await asAdmin(t).mutation(api.meetings.update, { id: landing!, organizationId });
    await expect(list({ organizationId })).resolves.toEqual(['landing']);
  });

  test('moves to meeting only the prospects of Motakaro that were not there yet', async () => {
    // Create Backend
    const t = createTestBackend();
    const organizationId = await t.run((ctx) => ctx.db.insert('organizations', { clerkId: 'org_a', name: 'A', slug: 'a', logo: '', plan: 'inactive', onboarded: true, starred: false, updated: 1 }));

    // Create Prospects
    const statuses = ['new', 'contacted', 'interested', 'won', 'lost'] as const;
    for (const status of statuses) await asAdmin(t).mutation(api.people.create, { name: status, status, email: `${status}@example.com` });
    await asAdmin(t).mutation(api.people.create, { name: 'foreign', email: 'new@example.com', organizationId });
    const read = () => t.run(async (ctx) => Object.fromEntries((await ctx.db.query('people').collect()).map(({ name, status }) => [name, status])));

    // Send Webhook
    const book = async (uid: string, emails: string[], organization?: string) => {
      const body = JSON.stringify({
        triggerEvent: 'BOOKING_CREATED',
        payload: { uid, title: uid, startTime: '2026-09-15T10:00:00.000Z', endTime: '2026-09-15T10:30:00.000Z', organizer: { email: 'admin@example.com' }, attendees: emails.map((email) => ({ email })), metadata: { organization } }
      });
      expect((await t.fetch('/calcom-sync', { method: 'POST', headers: { 'X-Cal-Signature-256': await signCalcomPayload(body) }, body })).status).toBe(200);
    };

    // Verify Organization
    const before = { new: 'new', contacted: 'contacted', interested: 'interested', won: 'won', lost: 'lost', foreign: 'new' };
    await book('organization', ['new@example.com'], await createToken(organizationId));
    expect(await read()).toEqual(before);

    // Verify Motakaro
    await book('landing', ['New@example.com']);
    expect(await read()).toEqual({ ...before, new: 'meeting' });
    await book(
      'admins',
      statuses.map((status) => `${status}@example.com`),
      await createToken('motakaro')
    );
    expect(await read()).toEqual({ ...before, new: 'meeting', contacted: 'meeting', interested: 'meeting' });
  });

  test('returns the organizations and meetings of a client', async () => {
    // Create Backend
    const t = createTestBackend();

    // Create Client
    const person = { email: 'Client@example.com', name: 'Grace', surname: 'Hopper', avatar: '' };
    await t.mutation(internal.clients.internalUpsert, { clerkId: 'client_123', ...person });
    await t.run((ctx) => Promise.all(['org_a', 'org_b'].map((clerkId) => ctx.db.insert('organizations', { clerkId, name: clerkId, slug: clerkId, logo: '', plan: 'inactive', onboarded: true, starred: false, updated: 1 }))));
    await t.mutation(internal.memberships.internalUpsert, { role: 'org:member', clientClerkId: 'client_123', organizationClerkId: 'org_a' });

    // Send Webhooks
    for (const [uid, email] of [
      ['own', 'client@example.com'],
      ['foreign', 'other@example.com']
    ]) {
      const body = JSON.stringify({
        triggerEvent: 'BOOKING_CREATED',
        payload: { uid, title: uid, startTime: '2026-09-15T10:00:00.000Z', endTime: '2026-09-15T10:30:00.000Z', organizer: { email: 'admin@example.com' }, attendees: [{ email }], metadata: {} }
      });
      await t.fetch('/calcom-sync', { method: 'POST', headers: { 'X-Cal-Signature-256': await signCalcomPayload(body) }, body });
    }

    // Verify Lists
    const client = await asAdmin(t).query(api.clients.get, { clerkId: 'client_123' });
    const organizations = await asAdmin(t).query(api.organizations.list, { clientId: client!._id });
    const meetings = await asAdmin(t).query(api.meetings.list, { clientId: client!._id });
    expect(organizations.map((organization) => organization.name)).toEqual(['org_a']);
    expect(meetings.map((meeting) => meeting.name)).toEqual(['own']);
    await expect(asClient(t).query(api.organizations.list, { clientId: client!._id })).rejects.toThrow('Unauthorized');
  });

  test.each(['admins', 'clients'] as const)('only accepts the %s events that Clerk signs', async (app) => {
    // Create Backend
    const t = createTestBackend();
    const event = { type: 'user.created', data: { id: 'person', email_addresses: [{ id: 'email', email_address: 'person@example.com' }], primary_email_address_id: 'email' } };
    const list = () => t.run(async (ctx) => (await ctx.db.query(app).collect()).map(({ email }) => email));

    // Verify Rejected Events
    const responses = [
      await t.fetch(`/clerk-${app}`, { method: 'POST', body: JSON.stringify(event) }),
      await sendClerkEvent(t, event, { app, secret: 'whsec_Zm9yZ2Vk' }),
      await sendClerkEvent(t, event, { app, sent: Date.now() - 10 * 60 * 1000 }) // Sent Again Later
    ];
    expect(responses.map(({ status }) => status)).toEqual([400, 400, 400]);
    expect(await list()).toEqual([]);

    // Verify Signed Event
    expect((await sendClerkEvent(t, event, { app })).status).toBe(200);
    expect(await list()).toEqual(['person@example.com']);
  });

  test('adds and removes the organizations and their members', async () => {
    // Create Backend
    const t = createTestBackend();
    const clerk = vi.fn<typeof fetch>(async () => Response.json({}));
    vi.stubGlobal('fetch', clerk);
    const send = async (type: string, data: object) => expect((await sendClerkEvent(t, { type, data })).status).toBe(200);
    const list = () => t.run((ctx) => ctx.db.query('memberships').collect());

    // Create Organization
    const organization = { id: 'org_a', name: 'Acme', slug: 'acme' };
    const membership = { role: 'org:member', organization, public_user_data: { user_id: 'client_123' } };
    await send('user.created', { id: 'client_123', email_addresses: [{ id: 'email', email_address: 'client@example.com' }] });
    await send('organization.created', organization);
    expect(JSON.stringify(clerk.mock.calls)).toContain('admin_delete_enabled');

    // Verify Members
    await send('organizationMembership.created', membership);
    await send('organizationMembership.updated', { ...membership, role: 'org:admin' });
    expect(await list()).toMatchObject([{ role: 'org:admin' }]);
    await send('organizationMembership.deleted', membership);
    expect(await list()).toEqual([]);

    // Verify Removed Organization
    await send('organizationMembership.created', membership);
    await send('organization.deleted', { id: 'org_a' });
    expect(await list()).toEqual([]);
    await expect(asAdmin(t).query(api.organizations.list, {})).resolves.toEqual([]);
  });

  test('saves the primary email of a Clerk user', async () => {
    // Create Backend
    const t = createTestBackend();

    // Send Webhook
    const emails = [
      { id: 'email_1', email_address: 'old@example.com' },
      { id: 'email_2', email_address: 'primary@example.com' }
    ];
    await sendClerkEvent(t, { type: 'user.created', data: { id: 'client_123', email_addresses: emails, primary_email_address_id: 'email_2' } });

    // Verify Email
    await expect(asClient(t).query(api.clients.clientGet, {})).resolves.toMatchObject({ email: 'primary@example.com' });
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
    await expect(asAdmin(t).query(api.invoices.browse, firstPage)).resolves.toMatchObject({ page: [] });

    // Ignore Repeated Webhook
    expect((await sendClerkEvent(t, payment('paid'))).status).toBe(200);
    expect((await sendClerkEvent(t, payment('paid'))).status).toBe(200);

    // Verify Invoice
    const { page: invoices } = await asAdmin(t).query(api.invoices.browse, firstPage);
    expect(invoices).toHaveLength(1);
    expect(invoices[0]).toMatchObject({ name: 'Rollout Plan', amount: 950, currency: 'usd', status: 'paid', clerkId: 'payment_123' });

    // Update Invoice
    const { _id: id } = invoices[0]!;
    await expect(asClient(t).mutation(api.invoices.update, { id, starred: true })).rejects.toThrow('Unauthorized');
    await asAdmin(t).mutation(api.invoices.update, { id, name: 'First Month', starred: true });
    expect((await sendClerkEvent(t, payment('paid'))).status).toBe(200);
    await expect(asAdmin(t).query(api.invoices.get, { id })).resolves.toMatchObject({ name: 'First Month', starred: true, note: '', amount: 950 });

    // Keep Payment
    await expect(asAdmin(t).mutation(api.invoices.update, { id, amount: 1 })).rejects.toThrow('Payments cannot change');
    await expect(asAdmin(t).mutation(api.invoices.remove, { id })).rejects.toThrow('Payments cannot be deleted');
  });

  test('notifies the other side of a meeting', async () => {
    // Create Backend
    const t = createTestBackend();
    vi.stubGlobal('fetch', async () => Response.json({ data: {} }));
    const organizationId = await t.run((ctx) => ctx.db.insert('organizations', { clerkId: 'org_a', name: 'Veta', slug: 'veta', logo: '', plan: 'inactive', onboarded: true, starred: false, updated: 1 }));
    const organization = await createToken(organizationId);
    const booking = (uid: string, day: string, metadata = {}) => ({ uid, title: 'Call', startTime: `2026-12-${day}T10:00:00.000Z`, endTime: `2026-12-${day}T10:30:00.000Z`, organizer: { email: 'admin@example.com' }, attendees: [{ email: 'lead@example.com' }], metadata });
    const obtainId = async (calcomId: string) => (await asAdmin(t).query(api.meetings.get, { calcomId }))!._id;

    // Verify Bookings
    await sendCalcomEvent(t, 'BOOKING_CREATED', booking('landing', '20', { actor: 'admins' }));
    await sendCalcomEvent(t, 'BOOKING_CREATED', booking('client', '21', { organization, actor: 'clients' }));
    await sendCalcomEvent(t, 'BOOKING_CREATED', booking('admin', '22', { organization, actor: 'admins' }));
    await sendCalcomEvent(t, 'BOOKING_CREATED', booking('admin', '22', { organization, actor: 'admins' }));
    await sendCalcomEvent(t, 'BOOKING_CREATED', booking('outside', '23', { organization: await createToken('motakaro'), actor: 'admins' })); // Booked by the Team
    const [landing, client, admin] = await Promise.all(['landing', 'client', 'admin'].map(obtainId));
    expect(await listNotifications(t)).toEqual([
      { name: 'New Website Booking', content: 'lead@example.com booked a meeting for Dec 20.', starred: true, link: `/motakaro/meetings/${landing}`, to: 'motakaro' },
      { name: 'Meeting Booked', content: 'Veta booked a meeting for Dec 21.', starred: false, link: `/motakaro/meetings/${client}`, to: 'motakaro' },
      { name: 'Meeting Booked', content: 'Motakaro booked a meeting for Dec 22.', starred: false, link: `/meetings/${admin}`, to: 'org_a' }
    ]);

    // Verify Moves
    await asAdmin(t).action(api.meetings.reschedule, { id: client!, start: 1, reason: '' });
    await sendCalcomEvent(t, 'BOOKING_RESCHEDULED', { ...booking('client_2', '23'), rescheduleUid: 'client' });
    await asAdmin(t).action(api.meetings.reschedule, { id: client!, start: 1, reason: '' });
    await sendCalcomEvent(t, 'BOOKING_RESCHEDULED', { ...booking('client_3', '24'), rescheduleUid: 'client_2' });
    expect((await listNotifications(t)).slice(3)).toEqual([{ name: 'Meeting Moved', content: 'Motakaro moved a meeting to Dec 24.', starred: false, link: `/meetings/${client}`, to: 'org_a' }]);

    // Forget After Failures
    vi.stubGlobal('fetch', async () => Response.json({}, { status: 500 }));
    await expect(asAdmin(t).action(api.meetings.cancel, { id: client!, reason: '' })).rejects.toThrow();
    vi.unstubAllGlobals();
    await sendCalcomEvent(t, 'BOOKING_CANCELLED', { uid: 'client_3' });
    await sendCalcomEvent(t, 'BOOKING_CANCELLED', { uid: 'client_3' });
    expect((await listNotifications(t)).slice(4)).toEqual([{ name: 'Meeting Cancelled', content: 'Veta cancelled the meeting of Dec 24.', starred: true, link: `/motakaro/meetings/${client}`, to: 'motakaro' }]);
  });

  test('notifies the changes of plan and the failed renewals', async () => {
    // Create Backend
    const t = createTestBackend();
    await t.mutation(internal.organizations.internalUpsert, { clerkId: 'org_a', name: 'Veta', slug: 'veta', logo: '' });
    const id = await t.run(async (ctx) => (await ctx.db.query('organizations').first())!._id);
    const sendPlan = (type: string, slug: string) => sendClerkEvent(t, { type: `subscriptionItem.${type}`, data: { plan: { slug }, payer: { organization_id: 'org_a' } } });
    const sendFailure = (charge_type: string) => sendClerkEvent(t, { type: 'paymentAttempt.updated', data: { id: 'payment', status: 'failed', charge_type, payer: { organization_id: 'org_a' }, subscription_items: [{ plan: { name: 'Scaling' } }] } });

    const sendCancel = async (next: string) => {
      const items = [next].map((slug) => ({ object: 'commerce_subscription_item', status: 'upcoming', plan: { object: 'commerce_plan', slug } }));
      vi.stubGlobal('fetch', async () => Response.json({ object: 'commerce_subscription', subscription_items: items }));
      await sendPlan('canceled', 'scaling');
    };

    // Send Webhooks
    await sendPlan('active', 'inactive');
    await sendPlan('active', 'rollout');
    await sendPlan('active', 'rollout');
    await sendPlan('active', 'scaling');
    await sendCancel('rollout');
    await sendFailure('checkout');
    await sendFailure('recurring');
    await sendCancel('inactive');
    await sendPlan('active', 'inactive');

    // Verify Notifications
    const motakaro = { starred: true, link: `/motakaro/organizations/${id}`, to: 'motakaro' };
    expect(await listNotifications(t)).toEqual([
      { ...motakaro, name: 'Plan Activated', content: 'Veta activated the Rollout plan.' },
      { ...motakaro, name: 'Plan Changed', content: 'Veta changed to the Scaling plan.' },
      { ...motakaro, name: 'Payment Failed', content: 'The Scaling Plan payment of Veta failed.' },
      { name: 'Payment Failed', content: 'Your Scaling Plan payment failed. Check your card in Organization, Billing.', starred: true, link: undefined, to: 'org_a' },
      { ...motakaro, name: 'Plan Cancelled', content: 'Veta cancelled the Scaling plan.' }
    ]);
  });
});
