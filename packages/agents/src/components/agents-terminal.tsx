import type { EveToolPart } from 'eve/react';
import { TerminalIcon } from 'lucide-react';

import { AgentsLine } from '@workspace/agents/components/agents-line';
import { CodeBlock, CodeBlockContent } from '@workspace/ui/components/code-block';
import { TraceCollapsible, TraceCollapsibleContent, TraceCollapsibleTrigger } from '@workspace/ui/components/trace';

interface Command {
  input?: { command: string };
  output?: { stdout: string; stderr: string; exitCode?: number };
}

interface AgentsTerminalProps {
  part: EveToolPart;
  isStreaming: boolean;
}

export function AgentsTerminal({ part, isStreaming }: AgentsTerminalProps) {
  const { input, output } = part as Command;
  const error = part.error?.message;
  const isRunning = isStreaming && !output && !error;
  const isStopped = !isRunning && !output;

  const line = (
    <AgentsLine
      icon={<TerminalIcon />}
      title={part.label}
      description={output?.exitCode ? `Exit Code ${output.exitCode}` : isStopped ? 'Stopped' : undefined}
      status={isRunning ? 'running' : isStopped || output?.exitCode ? 'error' : undefined}
    />
  );

  if (!input) return line;

  return (
    <TraceCollapsible>
      <TraceCollapsibleTrigger>{line}</TraceCollapsibleTrigger>
      <TraceCollapsibleContent>
        <CodeBlock size="sm">
          <CodeBlockContent
            wrap
            className="max-h-64"
          >
            {[`$ ${input.command}`, output?.stdout, output?.stderr, error]
              .filter(Boolean)
              .map((text) => text!.trimEnd())
              .join('\n')}
          </CodeBlockContent>
        </CodeBlock>
      </TraceCollapsibleContent>
    </TraceCollapsible>
  );
}
