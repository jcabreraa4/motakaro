import { useAuth } from '@clerk/nextjs';
import { useQuery } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';

import { useLocation } from '@/hooks/use-location';

export function useOrganizations() {
  const { slug, isInternal } = useLocation();
  const { isLoaded } = useAuth();

  const organizations = useQuery(api.organizations.list, isLoaded ? {} : 'skip');
  const activeOrganization = organizations?.find((organization) => organization.slug === slug);

  // Empty in Motakaro
  const organizationId = isInternal ? undefined : activeOrganization?._id;

  const getName = (id?: Id<'organizations'>) => organizations?.find((organization) => organization._id === id)?.name;

  return { organizations, activeOrganization, organizationId, getName };
}
