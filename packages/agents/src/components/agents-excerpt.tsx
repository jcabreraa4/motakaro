import { AgentsText } from '@workspace/agents/components/agents-text';
import { cn } from '@workspace/ui/lib/utils';

interface AgentsExcerptProps {
  text: string;
  isRemoved?: boolean;
}

// Part of a Document That Changes
export function AgentsExcerpt({ text, isRemoved }: AgentsExcerptProps) {
  return (
    <AgentsText
      text={text}
      streaming={false}
      className={cn('max-h-64 overflow-y-auto rounded-md border p-3', isRemoved && 'text-muted-foreground line-through')}
    />
  );
}
