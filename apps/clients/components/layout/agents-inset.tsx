'use client';

import { useAuth } from '@clerk/nextjs';
import { useMutation, useQuery } from 'convex/react';

import { AgentsMain } from '@workspace/agents/components/agents-main';
import { useAgentsSession } from '@workspace/agents/hooks/use-agents-session';
import { useOpenPath } from '@workspace/agents/hooks/use-open-path';
import { speakText } from '@workspace/agents/utils/speak-text';
import { transcribeAudio } from '@workspace/agents/utils/transcribe-audio';
import { api } from '@workspace/backend/_generated/api';

import { records } from '@/components/layout/agents-records';
import { env } from '@/env';

const baseUrl = env.NEXT_PUBLIC_EVE_URL;

function AgentsSession() {
  const { isLoaded, userId, getToken } = useAuth();
  const openPath = useOpenPath();
  const agent = useAgentsSession({ baseUrl, userId, getToken, onOpen: openPath });

  const threads = useQuery(api.threads.list, isLoaded ? {} : 'skip');
  const members = useQuery(api.clients.clientList, isLoaded ? {} : 'skip');
  const client = useQuery(api.clients.clientGet, isLoaded ? {} : 'skip');
  const upsertThread = useMutation(api.threads.upsert);
  const updateThread = useMutation(api.threads.update);
  const removeThread = useMutation(api.threads.remove);
  const updateClient = useMutation(api.clients.clientUpdate);

  return (
    <AgentsMain
      agent={agent}
      threads={threads}
      userId={userId}
      members={members}
      records={records}
      permission={client?.permission}
      onPermission={(permission) => updateClient({ permission })}
      onSend={upsertThread}
      onUpdate={updateThread}
      onRemove={removeThread}
      onTranscribe={async (audio) => transcribeAudio(baseUrl, (await getToken()) ?? '', audio)}
      onSpeak={async (text) => speakText(baseUrl, (await getToken()) ?? '', text)}
    />
  );
}

export function AgentsInset() {
  const { orgId } = useAuth();

  // New Thread per Organization
  return <AgentsSession key={orgId} />;
}
