import { useOpenPath } from '@workspace/agents/hooks/use-open-path';

import { useRecordPath } from '@/hooks/use-record-path';

// Open From the Chat
export function useOpenRecord() {
  const openPath = useOpenPath();
  const getPath = useRecordPath();

  return (...record: Parameters<typeof getPath>) => openPath(getPath(...record));
}
