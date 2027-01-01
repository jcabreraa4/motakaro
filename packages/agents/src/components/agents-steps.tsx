import { AgentsLine } from '@workspace/agents/components/agents-line';
import { Trace, TraceCollapsible, TraceCollapsibleContent, TraceCollapsibleTrigger } from '@workspace/ui/components/trace';

interface AgentsStepsProps {
  isRunning: boolean;
  current: number; // None Between Two Steps
  children: React.ReactNode[];
}

// Current Before All
export function AgentsSteps({ isRunning, current, children }: AgentsStepsProps) {
  if (isRunning && current === -1) {
    return (
      <AgentsLine
        title="Thinking"
        status="running"
      />
    );
  }

  if (isRunning) return <Trace>{children[current]}</Trace>;
  if (children.length === 1) return <Trace>{children}</Trace>;

  return (
    <Trace>
      <TraceCollapsible>
        <TraceCollapsibleTrigger>
          <AgentsLine title={`${children.length} Steps`} />
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <Trace>{children}</Trace>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  );
}
