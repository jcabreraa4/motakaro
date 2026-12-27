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
  streaming: boolean;
}

export function AgentsTerminal({ part, streaming }: AgentsTerminalProps) {
  const { input, output } = part as Command;
  const error = part.error?.message;
  const running = streaming && !output && !error;
  const stopped = !running && !output;

  const line = (
    <AgentsLine
      icon={<TerminalIcon />}
      title={part.label}
      description={output?.exitCode ? `Exit Code ${output.exitCode}` : stopped ? 'Stopped' : undefined}
      status={running ? 'running' : stopped || output?.exitCode ? 'error' : undefined}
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
