import { useQuery } from 'convex/react';

import { AgentsExcerpt } from '@workspace/agents/components/agents-excerpt';
import { api } from '@workspace/backend/_generated/api';

interface DocumentsExcerptProps {
  id: string;
  from: string;
  to?: string;
}

// Blocks That the Agent Wants to Replace
export function DocumentsExcerpt({ id, from, to = from }: DocumentsExcerptProps) {
  const blocks = useQuery(api.texts.read, { id }) ?? [];
  const start = blocks.findIndex((block) => block.id === from);
  const end = blocks.findIndex((block) => block.id === to);
  if (start === -1) return null; // Loading or Already Changed

  return (
    <AgentsExcerpt
      isRemoved
      text={blocks
        .slice(start, end + 1)
        .map((block) => block.text)
        .join('\n\n')}
    />
  );
}
