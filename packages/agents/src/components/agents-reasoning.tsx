import { useState } from 'react';

import { AgentsLine } from '@workspace/agents/components/agents-line';
import { TraceCollapsible, TraceCollapsibleContent, TraceCollapsibleTrigger } from '@workspace/ui/components/trace';

interface AgentsReasoningProps {
  text: string;
  isRunning: boolean;
}

export function AgentsReasoning({ text, isRunning }: AgentsReasoningProps) {
  const [open, setOpen] = useState<boolean>();

  const line = (
    <AgentsLine
      title={isRunning ? 'Thinking' : 'Thought'}
      status={isRunning ? 'running' : undefined}
    />
  );

  if (!text) return line;

  // Open While Thinking
  return (
    <TraceCollapsible
      open={open ?? isRunning}
      onOpenChange={setOpen}
    >
      <TraceCollapsibleTrigger>{line}</TraceCollapsibleTrigger>
      <TraceCollapsibleContent className="whitespace-pre-wrap">{text}</TraceCollapsibleContent>
    </TraceCollapsible>
  );
}
