import { z } from 'zod';

import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';
import { localDay, recordId } from '@workspace/records/utils/fields';
import { listPages } from '@workspace/records/utils/list-pages';
import { defineSection } from '@workspace/records/workspace';

const fields = z.object({ name: z.string(), note: z.string(), starred: z.boolean() });

const payment = z.object({
  organizationId: recordId('organizations'),
  amount: z.number().positive(),
  currency: z.enum(['usd', 'eur']),
  status: z.enum(['pending', 'paid']),
  date: localDay
});

export const invoices = defineSection({
  name: 'invoice',
  list: (ctx, { organizationId }) => (organizationId ? ctx.convex.query(api.invoices.list, { organizationId: organizationId as Id<'organizations'> }) : listPages(ctx, (paginationOpts) => ctx.convex.query(api.invoices.browse, { search: '', paginationOpts }))),
  get: ({ convex }, id) => convex.query(api.invoices.get, { id }),
  toRow: (invoice, { names }) => ({
    id: invoice._id,
    name: invoice.name,
    date: invoice.date, // Without Hour
    amount: invoice.amount,
    currency: invoice.currency,
    status: invoice.status,
    isPayment: !!invoice.clerkId, // Fixed by Clerk
    organization: names[invoice.organizationId],
    note: invoice.note || undefined,
    starred: invoice.starred
  }),
  create: {
    input: fields.partial().required({ name: true }).extend(payment.shape),
    run: ({ convex }, data) => convex.mutation(api.invoices.create, { note: '', starred: false, ...data })
  },
  update: {
    input: fields.extend(payment.shape).partial().describe('Payments of the app only change their name, note and starred'),
    run: ({ convex }, invoice, data) => convex.mutation(api.invoices.update, { id: invoice._id, ...data })
  },
  remove: ({ convex }, invoice) => convex.mutation(api.invoices.remove, { id: invoice._id })
});
