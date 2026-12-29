import { useState } from 'react';

import type { EveToolPart, UseEveAgentReturn } from 'eve/react';

import { AgentsMedia } from '@workspace/agents/components/agents-media';
import { AgentsRecords } from '@workspace/agents/components/agents-records';
import { AgentsText } from '@workspace/agents/components/agents-text';
import { AgentsTool, ToolLine } from '@workspace/agents/components/agents-tool';
import { type AgentsRecords as Records, recordRefs } from '@workspace/agents/utils/agents-records';
import { isMedia } from '@workspace/agents/utils/group-parts';
import { subagentTools } from '@workspace/agents/utils/subagent-tools';
import { Trace, TraceCollapsible, TraceCollapsibleContent, TraceCollapsibleTrigger } from '@workspace/ui/components/trace';

interface AgentsSubagentProps {
  agent: UseEveAgentReturn;
  part: EveToolPart;
  isStreaming: boolean;
  records: Records;
  onSave?: (id: string) => Promise<boolean>;
}

export function AgentsSubagent({ agent, part, isStreaming, records, onSave }: AgentsSubagentProps) {
  const [open, setOpen] = useState<boolean>();

  const isWorking = isStreaming && part.state === 'running';
  const tools = subagentTools(agent, part);
  const report = part.error?.message ?? part.output;

  // Open While Working
  return (
    <>
      <TraceCollapsible
        open={open ?? isWorking}
        onOpenChange={setOpen}
      >
        <TraceCollapsibleTrigger>
          <ToolLine
            part={part}
            isStreaming={isStreaming}
          />
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent className="flex flex-col gap-3">
          {tools.length > 0 && (
            <Trace>
              {tools.map((tool) => (
                <AgentsTool
                  key={tool.callId}
                  part={tool}
                  isStreaming={isWorking}
                />
              ))}
            </Trace>
          )}
          {typeof report === 'string' && (
            <AgentsText
              text={report}
              isStreaming={false}
            />
          )}
        </TraceCollapsibleContent>
      </TraceCollapsible>
      {tools.filter(isMedia).map((tool) => (
        <AgentsMedia
          key={tool.callId}
          part={tool}
          onSave={onSave}
        />
      ))}
      <AgentsRecords
        records={records}
        refs={tools.flatMap(recordRefs)}
      />
    </>
  );
}
