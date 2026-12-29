import type { EveToolPart } from 'eve/react';

import { AgentsLine } from '@workspace/agents/components/agents-line';
import { AgentsTerminal } from '@workspace/agents/components/agents-terminal';
import { toolText } from '@workspace/agents/utils/tool-text';
import { CodeBlock, CodeBlockContent, CodeBlockHeader, CodeBlockTitle } from '@workspace/ui/components/code-block';
import { TraceCollapsible, TraceCollapsibleContent, TraceCollapsibleTrigger } from '@workspace/ui/components/trace';

const descriptions: Partial<Record<EveToolPart['state'], string>> = {
  completed: undefined,
  failed: 'Failed',
  rejected: 'Denied',
  cancelled: 'Cancelled'
};

interface ToolDetailProps {
  title: string;
  value: unknown;
  variant?: 'default' | 'destructive';
}

function ToolDetail({ title, value, variant }: ToolDetailProps) {
  if (value === undefined) return null;

  return (
    <CodeBlock
      size="sm"
      variant={variant}
    >
      <CodeBlockHeader>
        <CodeBlockTitle>{title}</CodeBlockTitle>
      </CodeBlockHeader>
      <CodeBlockContent
        wrap
        className="max-h-64"
      >
        {toolText(value)}
      </CodeBlockContent>
    </CodeBlock>
  );
}

interface AgentsToolProps {
  part: EveToolPart;
  isStreaming: boolean;
}

export function ToolLine({ part, isStreaming }: AgentsToolProps) {
  const hasEnded = part.state in descriptions;
  const isRunning = !hasEnded && isStreaming;

  return (
    <AgentsLine
      title={part.label}
      description={hasEnded || isRunning ? descriptions[part.state] : 'Stopped'}
      status={isRunning ? 'running' : part.state === 'failed' ? 'error' : undefined}
    />
  );
}

export function AgentsTool({ part, isStreaming }: AgentsToolProps) {
  if (part.name === 'bash') {
    return (
      <AgentsTerminal
        part={part}
        isStreaming={isStreaming}
      />
    );
  }

  const line = (
    <ToolLine
      part={part}
      isStreaming={isStreaming}
    />
  );

  if (!(part.state in descriptions)) return line;

  return (
    <TraceCollapsible>
      <TraceCollapsibleTrigger>{line}</TraceCollapsibleTrigger>
      <TraceCollapsibleContent className="flex flex-col gap-2">
        <ToolDetail
          title="Input"
          value={part.input}
        />
        {part.error ? (
          <ToolDetail
            title="Error"
            value={part.error.message}
            variant="destructive"
          />
        ) : (
          <ToolDetail
            title="Output"
            value={part.output}
          />
        )}
      </TraceCollapsibleContent>
    </TraceCollapsible>
  );
}
