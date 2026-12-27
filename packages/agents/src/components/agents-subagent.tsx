import { useState } from 'react';

import type { EveToolPart, UseEveAgentReturn } from 'eve/react';

import { AgentsImage } from '@workspace/agents/components/agents-image';
import { AgentsText } from '@workspace/agents/components/agents-text';
import { AgentsTool, ToolLine } from '@workspace/agents/components/agents-tool';
import { isImage } from '@workspace/agents/utils/group-parts';
import { subagentTools } from '@workspace/agents/utils/subagent-tools';
import { Trace, TraceCollapsible, TraceCollapsibleContent, TraceCollapsibleTrigger } from '@workspace/ui/components/trace';

interface AgentsSubagentProps {
  agent: UseEveAgentReturn;
  part: EveToolPart;
  streaming: boolean;
  onSave?: (id: string) => Promise<boolean>;
}

export function AgentsSubagent({ agent, part, streaming, onSave }: AgentsSubagentProps) {
  const [open, setOpen] = useState<boolean>();

  const working = streaming && part.state === 'running';
  const tools = subagentTools(agent, part);
  const report = part.error?.message ?? part.output;

  // Open While Working, Unless the User Toggled It
  return (
    <>
      <TraceCollapsible
        open={open ?? working}
        onOpenChange={setOpen}
      >
        <TraceCollapsibleTrigger>
          <ToolLine
            part={part}
            streaming={streaming}
          />
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent className="flex flex-col gap-3">
          {tools.length > 0 && (
            <Trace>
              {tools.map((tool) => (
                <AgentsTool
                  key={tool.callId}
                  part={tool}
                  streaming={working}
                />
              ))}
            </Trace>
          )}
          {typeof report === 'string' && (
            <AgentsText
              text={report}
              streaming={false}
            />
          )}
        </TraceCollapsibleContent>
      </TraceCollapsible>
      {tools.filter(isImage).map((tool) => (
        <AgentsImage
          key={tool.callId}
          part={tool}
          onSave={onSave}
        />
      ))}
    </>
  );
}
