'use client';

import { useAuth } from '@clerk/nextjs';
import { useMutation, useQuery } from 'convex/react';

import { AgentsMain } from '@workspace/agents/components/agents-main';
import { useAgentsSession } from '@workspace/agents/hooks/use-agents-session';
import { useOpenPath } from '@workspace/agents/hooks/use-open-path';
import { speakText } from '@workspace/agents/utils/speak-text';
import { transcribeAudio } from '@workspace/agents/utils/transcribe-audio';
import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';

import { env } from '@/env';
import { useAgentsRecords } from '@/hooks/use-agents-records';

const baseUrl = env.NEXT_PUBLIC_EVE_URL;

export function AgentsInset() {
  const { isLoaded, userId, getToken } = useAuth();
  const openPath = useOpenPath();
  const agent = useAgentsSession({ baseUrl, userId, getToken, onOpen: openPath });

  const records = useAgentsRecords(isLoaded);
  const threads = useQuery(api.threads.list, isLoaded ? {} : 'skip');
  const members = useQuery(api.admins.list, isLoaded ? {} : 'skip');
  const admin = useQuery(api.admins.get, isLoaded ? {} : 'skip');
  const upsertThread = useMutation(api.threads.upsert);
  const updateThread = useMutation(api.threads.update);
  const removeThread = useMutation(api.threads.remove);
  const updateAdmin = useMutation(api.admins.update);
  const saveFile = useMutation(api.multimedia.save);

  return (
    <AgentsMain
      agent={agent}
      threads={threads}
      userId={userId}
      members={members}
      records={records}
      permission={admin?.permission}
      onPermission={(permission) => updateAdmin({ permission })}
      onSend={upsertThread}
      onUpdate={updateThread}
      onRemove={removeThread}
      onTranscribe={async (audio) => transcribeAudio(baseUrl, (await getToken()) ?? '', audio)}
      onSpeak={async (text) => speakText(baseUrl, (await getToken()) ?? '', text)}
      onSave={(id) => saveFile({ id: id as Id<'multimedia'> })}
    />
  );
}
