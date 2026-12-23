'use client';

import { useAuth } from '@clerk/nextjs';
import { useEveAgent } from 'eve/react';

import { AgentsMain } from '@workspace/agents/components/agents-main';

import { env } from '@/env';

const baseUrl = env.NEXT_PUBLIC_EVE_URL;

function AgentsSession() {
  const { getToken } = useAuth();
  const agent = useEveAgent({
    baseUrl,
    auth: { bearer: async () => (await getToken()) ?? '' }
  });

  return <AgentsMain agent={agent} />;
}

export function AgentsInset() {
  const { orgId } = useAuth();

  // New Chat per Organization
  return <AgentsSession key={orgId} />;
}
