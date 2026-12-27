import { useRouter } from 'next/navigation';

import { useAgents } from '@workspace/agents/hooks/use-agents';

import { useRecordPath } from '@/hooks/use-record-path';

// Opens a Record From the Chat, Which Covers the Page in Mobile
export function useOpenRecord() {
  const { push } = useRouter();
  const { isMobile, setOpen } = useAgents();
  const getPath = useRecordPath();

  return (...record: Parameters<typeof getPath>) => {
    if (isMobile) setOpen(false);
    push(getPath(...record));
  };
}
