import type { EveMessagePart, UseEveAgentReturn } from 'eve/react';
import { ArrowUpRightIcon, GlobeIcon } from 'lucide-react';

import { AgentsLine } from '@workspace/agents/components/agents-line';
import { messageSources } from '@workspace/agents/utils/message-sources';
import { Trace, TraceCollapsible, TraceCollapsibleContent, TraceCollapsibleTrigger, TraceDescription, TraceIcon, TraceLine, TraceTitle } from '@workspace/ui/components/trace';

interface AgentsSourcesProps {
  agent: UseEveAgentReturn;
  parts: readonly EveMessagePart[];
}

export function AgentsSources({ agent, parts }: AgentsSourcesProps) {
  const sources = messageSources(agent, parts);
  if (sources.length === 0) return null;

  return (
    <Trace>
      <TraceCollapsible>
        <TraceCollapsibleTrigger>
          <AgentsLine
            icon={<GlobeIcon />}
            title={sources.length === 1 ? '1 Source' : `${sources.length} Sources`}
          />
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <Trace>
            {sources.map(({ title, url }) => (
              <a
                key={url}
                href={url}
                target="_blank"
                rel="noreferrer"
              >
                <TraceLine>
                  <TraceTitle>{title}</TraceTitle>
                  <TraceDescription>{new URL(url).hostname.replace('www.', '')}</TraceDescription>
                  <TraceIcon>
                    <ArrowUpRightIcon />
                  </TraceIcon>
                </TraceLine>
              </a>
            ))}
          </Trace>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  );
}
