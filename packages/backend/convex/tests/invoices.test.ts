import { afterEach, describe, expect, test, vi } from 'vitest';

import { api } from '../_generated/api';
import { asAdmin, asClient, createTestBackend } from './test.setup';
import type { TestBackend } from './test.setup';

// Invoices Fixtures

const payment = { amount: 1210.5, currency: 'eur' as const, status: 'pending' as const, date: '2026-12-30' };

function createOrganization(t: TestBackend, name = 'Faro') {
  return t.run((ctx) => ctx.db.insert('organizations', { clerkId: 'org_a', name, slug: 'faro', logo: '', plan: 'inactive', onboarded: true, starred: false, updated: 1 }));
}

// Answers as the Model
function mockModel(answer: object) {
  const openrouter = vi.fn<(url: string, init: RequestInit) => Promise<Response>>(async () => Response.json({ id: 'answer', model: 'model', choices: [{ index: 0, finish_reason: 'stop', message: { role: 'assistant', content: JSON.stringify(answer) } }], usage: { prompt_tokens: 1, completion_tokens: 1, total_tokens: 2 } }));
  vi.stubGlobal('fetch', openrouter);
  return openrouter;
}

const source = { type: 'application/pdf', data: new TextEncoder().encode('%PDF').buffer as ArrayBuffer };

// Invoices Tests

describe('Convex invoices', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test('creates, changes and removes a custom invoice', async () => {
    // Create Backend
    const t = createTestBackend();
    const organizationId = await createOrganization(t);

    // Create Invoice
    const invoice = { name: 'Workshop', note: '', starred: false, ...payment, organizationId };
    await expect(asClient(t).mutation(api.invoices.create, invoice)).rejects.toThrow('Unauthorized');
    await expect(asAdmin(t).mutation(api.invoices.create, { ...invoice, amount: 0 })).rejects.toThrow('Amount not valid');
    const id = await asAdmin(t).mutation(api.invoices.create, invoice);

    // Update Invoice
    await asAdmin(t).mutation(api.invoices.update, { id, amount: 1500, status: 'paid' });
    await expect(asAdmin(t).query(api.invoices.get, { id })).resolves.toMatchObject({ ...invoice, amount: 1500, status: 'paid' });

    // Remove Invoice
    await asAdmin(t).mutation(api.invoices.remove, { id });
    await expect(asAdmin(t).query(api.invoices.get, { id })).resolves.toBeNull();
  });

  test('obtains the fields of a document', async () => {
    // Create Backend
    const t = createTestBackend();
    await createOrganization(t);

    // Scan Document
    const openrouter = mockModel({ name: 'Workshop', ...payment, organization: 'Faro' });
    await expect(asAdmin(t).action(api.workflows.invoices.scan, { source })).resolves.toEqual({ name: 'Workshop', ...payment, organizationClerkId: 'org_a' });
    expect(openrouter.mock.calls[0]![1].body).toContain('data:application/pdf;base64');
  });

  test('never takes the amount of another currency or an unknown organization', async () => {
    // Create Backend
    const t = createTestBackend();
    await createOrganization(t);

    // Scan Document
    mockModel({ name: 'Workshop', ...payment, currency: 'other', date: 'Tomorrow', organization: 'Other' });
    const fields = await asAdmin(t).action(api.workflows.invoices.scan, { source });
    expect(fields).toEqual({ name: 'Workshop', status: 'pending' });
  });

  test('rejects what is not a document', async () => {
    // Create Backend
    const t = createTestBackend();

    // Verify Files
    const openrouter = mockModel({ name: null, amount: null, currency: null, status: null, date: null, organization: null });
    await expect(asAdmin(t).action(api.workflows.invoices.scan, { source: { ...source, type: 'text/plain' } })).rejects.toThrow('Only images and PDFs');
    expect(openrouter).not.toHaveBeenCalled();
    await expect(asAdmin(t).action(api.workflows.invoices.scan, { source })).rejects.toThrow('Nothing was found');
  });
});
