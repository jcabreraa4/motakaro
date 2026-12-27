import type { Route } from 'next';
import { useRouter } from 'next/navigation';

import { useAgents } from '@workspace/agents/hooks/use-agents';

// Opens a Record From the Chat, Which Covers the Page in Mobile
export function useOpenRecord() {
  const { push } = useRouter();
  const { isMobile, setOpen } = useAgents();

  return (section: string, record: { _id: string }) => {
    if (isMobile) setOpen(false);
    push(`/${section}/${record._id}` as Route);
  };
}
