import { z } from 'zod';

import { api } from '@workspace/backend/_generated/api';
import { formatDate } from '@workspace/records/utils/dates';
import { defineSection } from '@workspace/records/workspace';

// Created by the Payments
export const invoices = defineSection({
  name: 'invoice',
  async list({ convex }, { organizationId }) {
    const invoices = await convex.query(api.invoices.list, {});
    return organizationId ? invoices.filter((invoice) => invoice.organizationId === organizationId) : invoices;
  },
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
    input: z.object({ note: z.string(), starred: z.boolean() }).partial(),
    run: ({ convex }, invoice, data) => convex.mutation(api.invoices.update, { id: invoice._id, ...data })
  }
});
