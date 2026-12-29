import { MicIcon, SquareIcon } from 'lucide-react';

import type { useRecorder } from '@workspace/agents/hooks/use-recorder';
import { TextTooltip } from '@workspace/ui/components/custom/text-tooltip';
import { InputGroupButton } from '@workspace/ui/components/input-group';
import { Spinner } from '@workspace/ui/components/spinner';

type AgentsVoiceProps = Pick<ReturnType<typeof useRecorder>, 'status' | 'start' | 'stop'>;

export function AgentsVoice({ status, start, stop }: AgentsVoiceProps) {
  const isRecording = status === 'recording';
  const label = isRecording ? 'Stop Recording' : 'Record Audio';

  return (
    <TextTooltip text={label}>
      <InputGroupButton
        size="icon-sm"
        variant={isRecording ? 'destructive' : 'outline'}
        aria-label={label}
        disabled={status === 'loading'}
        onClick={isRecording ? stop : start}
      >
        {isRecording ? <SquareIcon /> : status === 'loading' ? <Spinner /> : <MicIcon />}
      </InputGroupButton>
    </TextTooltip>
  );
}
