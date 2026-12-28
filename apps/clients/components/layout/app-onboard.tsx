'use client';

import { useAuth } from '@clerk/nextjs';
import { useMutation, useQuery } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import { PersonOnboard } from '@workspace/layout/components/person-onboard';

export function AppOnboard() {
  const { isLoaded } = useAuth();

  const client = useQuery(api.clients.clientGet, isLoaded ? {} : 'skip');
  const updateClient = useMutation(api.clients.clientUpdate);

  if (!client) return null;

  return (
    <PersonOnboard
      person={client}
      onUpdate={updateClient}
    />
  );
}
