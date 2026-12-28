import type { EveToolPart, UseEveAgentReturn } from 'eve/react';

// Subagents Have Own Sessions
export function subagentTools(agent: UseEveAgentReturn, part: EveToolPart) {
  const child = Object.values(agent.agents).find((item) => item.callId === part.callId);
  if (!child || !('conversation' in child.observation)) return [];

  const parts = child.observation.conversation.messages.flatMap((message) => message.parts);
  return parts.filter((item): item is EveToolPart => item.type === 'tool' && item.kind !== 'control' && !item.hidden);
}
