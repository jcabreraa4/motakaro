import { BotIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { useWorkflow } from '@workspace/layout/hooks/use-workflow';
import { NoteField } from '@workspace/tiptap/components/note-field';
import { Button } from '@workspace/ui/components/button';
import { TextTooltip } from '@workspace/ui/components/custom/text-tooltip';
import { Spinner } from '@workspace/ui/components/spinner';

interface SummaryFieldProps {
  value: string;
  onValueChange: (value: string) => void;
  isChanged: boolean;
  website?: string; // Needed to Summarize
}

// Note with AI Summary
export function SummaryField({ value, onValueChange, isChanged, website }: SummaryFieldProps) {
  const { runWorkflow, loading } = useWorkflow(api.workflows.companies.summarize);

  return (
    <NoteField
      placeholder={loading ? 'Reading the website...' : undefined}
      value={value}
      onValueChange={onValueChange}
      isChanged={isChanged}
      disabled={loading}
      action={
        website?.trim() &&
        !value && (
          <TextTooltip text="Summarize">
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label="Summarize"
              disabled={loading}
              className="-my-1.5"
              onClick={() => runWorkflow({ website: website.trim() }, onValueChange)}
            >
              {loading ? <Spinner /> : <BotIcon />}
            </Button>
          </TextTooltip>
        )
      }
    />
  );
}
