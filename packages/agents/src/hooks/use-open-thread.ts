import type { UseEveAgentReturn } from 'eve/react';

import type { Thread } from '@workspace/agents/components/agents-threads';
import { useAgents } from '@workspace/agents/hooks/use-agents';
import { showError } from '@workspace/sentry/utils/show-error';

export function useOpenThread(agent: UseEveAgentReturn) {
  const { setOpen, setIsListed, setBranch } = useAgents();

  return ({ sessionId }: Thread) => {
    // Show Chat
    setOpen(true);
    setIsListed(false);
    if (sessionId === agent.session?.sessionId) return;

    // Change Thread
    setBranch(undefined);
    agent.replaceSession({ session: { sessionId, streamIndex: 0 }, events: [] }, { resume: true }).catch((error: Error) => {
      if (error.name !== 'AbortError') showError(error); // Left before Loading
    });
  };
}
