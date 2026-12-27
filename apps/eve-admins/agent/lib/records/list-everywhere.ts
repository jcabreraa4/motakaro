import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';
import type { Filters, RecordsContext } from '@workspace/records/workspace';

// Motakaro Records Have No Organization
export async function listEverywhere<T>({ convex }: RecordsContext, organizationId: Filters['organizationId'], list: (organizationId?: Id<'organizations'>) => Promise<T[]>) {
  if (organizationId === null) return await list();
  if (organizationId) return await list(organizationId as Id<'organizations'>);

  const organizations = await convex.query(api.organizations.list, {});
  const records = await Promise.all([list(), ...organizations.map((organization) => list(organization._id))]);
  return records.flat();
}
