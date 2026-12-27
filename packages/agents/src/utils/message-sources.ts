import type { EveMessagePart, UseEveAgentReturn } from 'eve/react';

import { subagentTools } from '@workspace/agents/utils/subagent-tools';

interface Source {
  title: string;
  url: string;
}

// Pages Found by the Agent and Its Subagents, Without Repeating
export function messageSources(agent: UseEveAgentReturn, parts: readonly EveMessagePart[]) {
  const tools = parts.flatMap((part) => (part.type !== 'tool' ? [] : part.kind === 'agent' ? subagentTools(agent, part) : part));
  const searches = tools.filter((tool) => tool.name === 'web_search' && tool.state === 'completed');
  const sources = searches.flatMap((tool) => (tool.output as { results: Source[] }).results);

  return [...new Map(sources.map((source) => [source.url, source])).values()];
}
