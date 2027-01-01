import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import { api } from '../_generated/api';
import { createToken } from '../utils/signer';
import { asAdmin, asClient, createTestBackend } from './test.setup';
import type { TestBackend } from './test.setup';

// Meetings Fixtures

async function seedMeetings(t: TestBackend) {
  return await t.run(async (ctx) => {
    // Create Organizations
    const [organizationA, organizationB] = await Promise.all(['org_a', 'org_b'].map((clerkId) => ctx.db.insert('organizations', { clerkId, name: clerkId, slug: clerkId, logo: '', plan: 'inactive', onboarded: true, starred: false, updated: 1 })));

    // Create Client
    const clientId = await ctx.db.insert('clients', { clerkId: 'client_123', email: 'grace@example.com', name: 'Grace', surname: 'Hopper', avatar: '', onboarded: true, starred: false, updated: 1 });
    await ctx.db.insert('memberships', { role: 'org:member', clientId, organizationId: organizationA!, updated: 1 });

    // Create Meetings
    const [own, foreign] = await Promise.all([organizationA, organizationB].map((organizationId, index) => ctx.db.insert('meetings', { calcomId: `booking_${index}`, name: 'Client Call', note: '', start: 1, end: 2, organizer: 'admin@example.com', attendees: ['grace@example.com'], status: 'scheduled', starred: false, updated: 1, organizationId })));

    // Return Ids
    return { organizationA: organizationA!, clientId, own: own!, foreign: foreign! };
  });
}

// Cal.com Mock

const calcom = vi.fn<(url: string, init: RequestInit) => Promise<Response>>();
const obtainBody = () => JSON.parse(calcom.mock.lastCall![1].body as string);

beforeEach(() => {
  calcom.mockReset().mockImplementation(async () => Response.json({ data: {} }));
  vi.stubGlobal('fetch', calcom);
});

afterEach(() => vi.unstubAllGlobals());

// Meetings Tests

const booking = { start: Date.parse('2026-12-28T10:00:00.000Z'), timeZone: 'Europe/Madrid', guests: ['alan@example.com'], message: 'Hello' };

describe('Convex meetings', () => {
  test('books with the identity and organization of the session', async () => {
    // Create Backend
    const t = createTestBackend();
    const { organizationA } = await seedMeetings(t);

    // Create Booking
    await asClient(t).action(api.meetings.clientCreate, booking);
    expect(obtainBody()).toMatchObject({
      start: '2026-12-28T10:00:00.000Z',
      attendee: { name: 'Grace Hopper', email: 'grace@example.com', timeZone: 'Europe/Madrid' },
      guests: ['alan@example.com'],
      metadata: { organization: await createToken(organizationA) },
      bookingFieldsResponses: { notes: 'Hello' }
    });

    // Verify Other Organizations
    calcom.mockClear();
    await expect(asClient(t, 'client_123', 'org_b').action(api.meetings.clientCreate, booking)).rejects.toThrow('Organization not found');
    expect(calcom).not.toHaveBeenCalled();
  });

  test('books with several clients and with people from outside', async () => {
    // Create Backend
    const t = createTestBackend();
    const { organizationA } = await seedMeetings(t);
    await asAdmin(t).mutation(api.people.create, { name: 'Ana', surname: 'Pérez', email: 'ana@lead.com' });

    // Verify Organization
    await asAdmin(t).action(api.meetings.create, { ...booking, guests: ['Grace@example.com', 'alan@example.com', 'grace@example.com'], organizationId: organizationA });
    expect(obtainBody()).toMatchObject({ attendee: { name: 'Grace Hopper', email: 'grace@example.com' }, guests: ['alan@example.com'], metadata: { organization: await createToken(organizationA), actor: 'admins' } });

    // Verify Outside
    await asAdmin(t).action(api.meetings.create, { ...booking, guests: ['ana@lead.com'] });
    expect(obtainBody()).toMatchObject({ attendee: { name: 'Ana Pérez', email: 'ana@lead.com' }, guests: [], metadata: { organization: await createToken('motakaro') } });
    await asAdmin(t).action(api.meetings.create, { ...booking, guests: ['leo@other.com'] });
    expect(obtainBody()).toMatchObject({ attendee: { name: 'leo', email: 'leo@other.com' } });

    // Verify Empty
    await expect(asAdmin(t).action(api.meetings.create, { ...booking, guests: [] })).rejects.toThrow('Add a guest first.');
  });

  test('lets clients manage only the meetings of their organization', async () => {
    // Create Backend
    const t = createTestBackend();
    const { own, foreign } = await seedMeetings(t);

    // Verify Foreign Meetings
    await expect(asClient(t).action(api.meetings.clientSlots, { id: foreign, start: 1, end: 2 })).rejects.toThrow('Meeting not found');
    await expect(asClient(t).action(api.meetings.clientReschedule, { id: foreign, start: 1, reason: '' })).rejects.toThrow('Meeting not found');
    await expect(asClient(t).action(api.meetings.clientCancel, { id: foreign, reason: '' })).rejects.toThrow('Meeting not found');
    expect(calcom).not.toHaveBeenCalled();

    // Verify Own Meetings
    await asClient(t).action(api.meetings.clientReschedule, { id: own, start: booking.start, reason: 'Travel' });
    expect(calcom.mock.lastCall![0]).toBe('https://api.cal.com/v2/bookings/booking_0/reschedule');
    expect(obtainBody()).toEqual({ start: '2026-12-28T10:00:00.000Z', reschedulingReason: 'Travel' });
    await asClient(t).action(api.meetings.clientCancel, { id: own, reason: '' });
    expect(calcom.mock.lastCall![0]).toBe('https://api.cal.com/v2/bookings/booking_0/cancel');
  });

  test('returns the free times and explains when one is taken', async () => {
    // Create Backend
    const t = createTestBackend();
    const { organizationA, clientId } = await seedMeetings(t);

    // Verify Slots
    calcom.mockResolvedValueOnce(Response.json({ data: { '2026-12-28': [{ start: '2026-12-28T10:00:00.000Z' }], '2026-12-29': [{ start: '2026-12-29T10:00:00.000Z' }] } }));
    await expect(asAdmin(t).action(api.meetings.slots, { start: 1, end: 2 })).resolves.toEqual([booking.start, booking.start + 24 * 60 * 60 * 1000]);

    // Verify Conflict
    calcom.mockResolvedValueOnce(Response.json({}, { status: 409 }));
    await expect(asAdmin(t).action(api.meetings.create, { ...booking, clientId, organizationId: organizationA })).rejects.toThrow('Time not available.');
  });
});
