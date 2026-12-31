'use client';

import { useAuth } from '@clerk/nextjs';
import { useMutation, useQuery } from 'convex/react';

import { AccountContact } from '@workspace/auth/components/account-contact';
import { api } from '@workspace/backend/_generated/api';

export function AppContact() {
  const { isLoaded } = useAuth();

  const client = useQuery(api.clients.clientGet, isLoaded ? {} : 'skip');
  const updateClient = useMutation(api.clients.clientUpdate);

  if (!client) return null;

  return (
    <AccountContact
      person={client}
      onUpdate={updateClient}
    />
  );
}
