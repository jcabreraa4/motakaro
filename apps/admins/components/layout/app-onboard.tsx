'use client';

import { useAuth } from '@clerk/nextjs';
import { useMutation, useQuery } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import { PersonOnboard } from '@workspace/layout/components/person-onboard';

export function AppOnboard() {
  const { isLoaded } = useAuth();

  const admin = useQuery(api.admins.get, isLoaded ? {} : 'skip');
  const updateAdmin = useMutation(api.admins.update);

  if (!admin) return null;

  return (
    <PersonOnboard
      person={admin}
      onUpdate={updateAdmin}
    />
  );
}
