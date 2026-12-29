import { useEveAgent } from 'eve/react';

interface AgentsSession {
  baseUrl: string;
  userId?: string | null;
  getToken: () => Promise<string | null>;
  onOpen: (path: string) => void; // Opened by the Agent
}

export function useAgentsSession({ baseUrl, userId, getToken, onOpen }: AgentsSession) {
  return useEveAgent({
    baseUrl,
    headers: { 'x-time-zone': Intl.DateTimeFormat().resolvedOptions().timeZone },
    auth: { bearer: async () => (await getToken()) ?? '' },
    followAgents: true, // Steps of the Subagents
    onData: ({ kind, value }) => {
      if (kind !== 'page') return;
      const page = value as { path: string; userId: string };
      if (page.userId === userId) onOpen(page.path);
    }
  });
}
