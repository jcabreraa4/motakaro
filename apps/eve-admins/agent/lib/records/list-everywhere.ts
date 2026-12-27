import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';
import type { RecordsContext } from '@workspace/records/workspace';

// Motakaro Records Have No Organization
export async function listEverywhere<T>({ convex }: RecordsContext, organizationId: string | undefined, list: (organizationId?: Id<'organizations'>) => Promise<T[]>) {
  if (organizationId === 'motakaro') return await list();
  if (organizationId) return await list(organizationId as Id<'organizations'>);

  const organizations = await convex.query(api.organizations.list, {});
  const records = await Promise.all([list(), ...organizations.map((organization) => list(organization._id))]);
  return records.flat();
}
