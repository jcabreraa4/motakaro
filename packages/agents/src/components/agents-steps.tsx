import { AgentsLine } from '@workspace/agents/components/agents-line';
import { Trace, TraceCollapsible, TraceCollapsibleContent, TraceCollapsibleTrigger } from '@workspace/ui/components/trace';

interface AgentsStepsProps {
  isRunning: boolean;
  isWaiting: boolean; // Between Two Steps
  children: React.ReactNode[];
}

// Current Before All
export function AgentsSteps({ isRunning, isWaiting, children }: AgentsStepsProps) {
  if (isRunning && isWaiting) {
    return (
      <AgentsLine
        title="Thinking"
        status="running"
      />
    );
  }

  if (isRunning || children.length === 1) return <Trace>{children.at(-1)}</Trace>;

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
