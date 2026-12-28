import { AgentsLine } from '@workspace/agents/components/agents-line';
import { Trace, TraceCollapsible, TraceCollapsibleContent, TraceCollapsibleTrigger } from '@workspace/ui/components/trace';

interface AgentsStepsProps {
  running: boolean;
  waiting: boolean; // Between Two Steps
  children: React.ReactNode[];
}

// Only the Current One While It Works, and Then All of Them in One Line
export function AgentsSteps({ running, waiting, children }: AgentsStepsProps) {
  if (running && waiting) {
    return (
      <AgentsLine
        title="Thinking"
        status="running"
      />
    );
  }

  if (running || children.length === 1) return <Trace>{children.at(-1)}</Trace>;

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
