import { BotIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { useWorkflow } from '@workspace/layout/hooks/use-workflow';
import { Button } from '@workspace/ui/components/button';
import { TextField } from '@workspace/ui/components/custom/text-field';
import { TextTooltip } from '@workspace/ui/components/custom/text-tooltip';
import { Spinner } from '@workspace/ui/components/spinner';

interface NoteFieldProps {
  value: string;
  onValueChange: (value: string) => void;
  isChanged: boolean;
  website?: string; // Needed to Summarize
}

// Note with AI Summary
export function NoteField({ value, onValueChange, isChanged, website }: NoteFieldProps) {
  const { runWorkflow, loading } = useWorkflow(api.workflows.companies.summarize);

  return (
    <TextField
      label="Note"
      placeholder={loading ? 'Reading the website...' : undefined}
      value={value}
      onValueChange={onValueChange}
      isChanged={isChanged}
      disabled={loading}
      isMultiline
      className="hidden xl:flex"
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
