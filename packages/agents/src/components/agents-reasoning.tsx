import { useState } from 'react';

import { AgentsLine } from '@workspace/agents/components/agents-line';
import { TraceCollapsible, TraceCollapsibleContent, TraceCollapsibleTrigger } from '@workspace/ui/components/trace';

interface AgentsReasoningProps {
  text: string;
  running: boolean;
}

export function AgentsReasoning({ text, running }: AgentsReasoningProps) {
  const [open, setOpen] = useState<boolean>();

  const line = (
    <AgentsLine
      title={running ? 'Thinking' : 'Thought'}
      status={running ? 'running' : undefined}
    />
  );

  if (!text) return line;

  // Open While Thinking, Unless the User Toggled It
  return (
    <TraceCollapsible
      open={open ?? running}
      onOpenChange={setOpen}
    >
      <TraceCollapsibleTrigger>{line}</TraceCollapsibleTrigger>
      <TraceCollapsibleContent className="whitespace-pre-wrap">{text}</TraceCollapsibleContent>
    </TraceCollapsible>
  );
}
