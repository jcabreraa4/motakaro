import { useState } from 'react';

import { useAction } from 'convex/react';
import { BotIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { showConvexError } from '@workspace/sentry/utils/show-error';
import { Button } from '@workspace/ui/components/button';
import { TextField } from '@workspace/ui/components/custom/text-field';
import { TextTooltip } from '@workspace/ui/components/custom/text-tooltip';
import { Spinner } from '@workspace/ui/components/spinner';

interface NoteFieldProps {
  value: string;
  onValueChange: (value: string) => void;
  isChanged: boolean;
  website?: string; // Without It There Is Nothing to Read
}

// Note of a Company, Written From Its Website While It Is Empty
export function NoteField({ value, onValueChange, isChanged, website }: NoteFieldProps) {
  const summarize = useAction(api.workflows.summarize);

  const [loading, setLoading] = useState(false);

  async function handleSummarize(website: string) {
    setLoading(true);
    await summarize({ website }).then(onValueChange).catch(showConvexError);
    setLoading(false);
  }

  return (
    <TextField
      label="Note"
      placeholder={loading ? 'Reading the website...' : undefined}
      value={value}
      onValueChange={onValueChange}
      isChanged={isChanged}
      disabled={loading}
      multiline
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
              onClick={() => handleSummarize(website.trim())}
            >
              {loading ? <Spinner /> : <BotIcon />}
            </Button>
          </TextTooltip>
        )
      }
    />
  );
}
