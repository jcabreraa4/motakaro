import type { Route } from 'next';
import { useRouter } from 'next/navigation';

import { useAgents } from '@workspace/agents/hooks/use-agents';

// Opens a Page From the Chat, Which Covers It in Mobile
export function useOpenPath() {
  const { push } = useRouter();
  const { isMobile, setOpen } = useAgents();

  return (path: string) => {
    if (isMobile) setOpen(false);
    push(path as Route);
  };
}
