import { useOpenPath } from '@workspace/agents/hooks/use-open-path';

// Open From the Chat
export function useOpenRecord() {
  const openPath = useOpenPath();

  return (section: string, record: { _id: string }) => openPath(`/${section}/${record._id}`);
}
