import { latestData } from 'eve/events';
import type { EveMessage, UseEveAgentReturn } from 'eve/react';

import type { SentMessage } from '@workspace/agents/store/agents-store';

// Local Ones Until They Are Saved
export function messageFiles(agent: UseEveAgentReturn, message: EveMessage, sent: SentMessage) {
  const { turnId, optimistic } = message.metadata ?? {};
  if (optimistic) return sent.files;

  const ids = ((turnId && latestData(agent.view, 'attachments', { id: turnId })) || []) as (string | null)[];
  const parts = message.parts.flatMap((part) => (part.type === 'file' ? [part] : []));
  return parts.map(({ filename, mediaType }, index) => {
    const local = sent.files[index];
    const url = ids[index] ? `/api/multimedia/${ids[index]}` : local?.name === filename ? local?.url : undefined;
    return { name: filename, type: mediaType, url };
  });
}
