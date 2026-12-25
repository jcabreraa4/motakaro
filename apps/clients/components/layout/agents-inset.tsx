'use client';

import { useAuth } from '@clerk/nextjs';
import { useMutation, useQuery } from 'convex/react';
import { useEveAgent } from 'eve/react';

import { AgentsMain } from '@workspace/agents/components/agents-main';
import { api } from '@workspace/backend/_generated/api';

import { env } from '@/env';

const baseUrl = env.NEXT_PUBLIC_EVE_URL;

function AgentsSession() {
  const { isLoaded, getToken } = useAuth();
  const agent = useEveAgent({
    baseUrl,
    auth: { bearer: async () => (await getToken()) ?? '' }
  });

  const threads = useQuery(api.threads.list, isLoaded ? {} : 'skip');
  const upsertThread = useMutation(api.threads.upsert);

  return (
    <AgentsMain
      agent={agent}
      threads={threads}
      onSend={upsertThread}
    />
  );
}

export function AgentsInset() {
  const { orgId } = useAuth();

  // New Thread per Organization
  return <AgentsSession key={orgId} />;
}
