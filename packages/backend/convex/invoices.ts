import { query } from './_generated/server';
import { verifyAdminAuth } from './auth';

export const list = query({
  args: {},
  handler: async (ctx) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Return Invoices
    return await ctx.db.query('invoices').order('desc').collect();
  }
});
