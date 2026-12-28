import type { Route } from 'next';
import { useRouter } from 'next/navigation';

import { useAgents } from '@workspace/agents/hooks/use-agents';

// Closes the Chat in Mobile
export function useOpenPath() {
  const { push } = useRouter();
  const { isMobile, setOpen } = useAgents();

  return (path: string) => {
    if (isMobile) setOpen(false);
    push(path as Route);
  };
}
