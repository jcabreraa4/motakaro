import { useEffect, useRef } from 'react';

import type { UseEveAgentReturn } from 'eve/react';
import { toast } from 'sonner';

import type { Thread } from '@workspace/agents/components/agents-threads';
import { useAgents } from '@workspace/agents/hooks/use-agents';
import { useOpenThread } from '@workspace/agents/hooks/use-open-thread';

// Only the Ones Not Seen
export function useWaitingThreads(agent: UseEveAgentReturn, threads?: Thread[]) {
  const { open, isListed } = useAgents();
  const openThread = useOpenThread(agent);
  const knownRef = useRef<Set<string>>(undefined);

  const seenId = open && !isListed ? agent.session?.sessionId : undefined;

  useEffect(() => {
    if (!threads) return;

    // Find New Ones
    const waiting = threads.filter((thread) => thread.owned && thread.status === 'waiting');
    const known = knownRef.current ?? new Set(waiting.map((thread) => thread.sessionId)); // Quiet When Loading
    knownRef.current = new Set(waiting.map((thread) => thread.sessionId));

    // Notify Person
    for (const thread of waiting) {
      if (known.has(thread.sessionId) || thread.sessionId === seenId) continue;
      toast.info('Approval needed.', {
        duration: 10000,
        action: { label: 'Open', onClick: () => openThread(thread) }
      });
    }
  }, [threads, seenId, openThread]);
}
