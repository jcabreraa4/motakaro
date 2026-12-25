import type { UseEveAgentReturn } from 'eve/react';

// Eve Compacts Long Conversations Before Answering
export function compactedTurns(agent: UseEveAgentReturn) {
  const completed = new Set(agent.events.flatMap((event) => (event.type === 'context.settled' && event.data.outcome === 'completed' ? event.data.changeId : [])));
  return new Set(agent.events.flatMap((event) => (event.type === 'context.started' && event.data.kind === 'compaction' && completed.has(event.data.changeId) ? (event.data.turnId ?? []) : [])));
}
