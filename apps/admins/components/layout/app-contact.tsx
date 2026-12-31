'use client';

import { useAuth } from '@clerk/nextjs';
import { useMutation, useQuery } from 'convex/react';

import { AccountContact } from '@workspace/auth/components/account-contact';
import { api } from '@workspace/backend/_generated/api';

export function AppContact() {
  const { isLoaded } = useAuth();

  const admin = useQuery(api.admins.get, isLoaded ? {} : 'skip');
  const updateAdmin = useMutation(api.admins.update);

  if (!admin) return null;

  return (
    <AccountContact
      person={admin}
      onUpdate={updateAdmin}
    />
  );
}
