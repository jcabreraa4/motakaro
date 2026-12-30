import { z } from 'zod';

import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';
import { formatDate } from '@workspace/records/utils/dates';
import { listPages } from '@workspace/records/utils/list-pages';
import { defineSection } from '@workspace/records/workspace';

// Created by the Payments
export const invoices = defineSection({
  name: 'invoice',
  list: ({ convex }, { organizationId }) => (organizationId ? convex.query(api.invoices.list, { organizationId: organizationId as Id<'organizations'> }) : listPages((paginationOpts) => convex.query(api.invoices.browse, { search: '', paginationOpts }))),
  get: ({ convex }, id) => convex.query(api.invoices.get, { id }),
  toRow: (invoice, { timeZone, names }) => ({
    id: invoice._id,
    name: invoice.name,
    date: formatDate(invoice._creationTime, timeZone),
    amount: invoice.amount,
    organization: names[invoice.organizationId],
    note: invoice.note || undefined,
    starred: invoice.starred
  }),
  update: {
    input: z.object({ name: z.string(), note: z.string(), starred: z.boolean() }).partial(),
    run: ({ convex }, invoice, data) => convex.mutation(api.invoices.update, { id: invoice._id, ...data })
  }
});
