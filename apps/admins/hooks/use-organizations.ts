import { useAuth } from '@clerk/nextjs';
import { useQuery } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';

import { useLocation } from '@/hooks/use-location';

export function useOrganizations() {
  const { slug } = useLocation();
  const { isLoaded } = useAuth();

  const organizations = useQuery(api.organizations.list, isLoaded ? {} : 'skip');
  const activeOrganization = organizations?.find((organization) => organization.slug === slug);

  return { organizations, activeOrganization };
}
