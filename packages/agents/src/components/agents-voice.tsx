import { MicIcon, SquareIcon } from 'lucide-react';

import type { useRecorder } from '@workspace/agents/hooks/use-recorder';
import { InputGroupButton } from '@workspace/ui/components/input-group';
import { Spinner } from '@workspace/ui/components/spinner';

type AgentsVoiceProps = Pick<ReturnType<typeof useRecorder>, 'status' | 'start' | 'stop'>;

export function AgentsVoice({ status, start, stop }: AgentsVoiceProps) {
  const recording = status === 'recording';

  return (
    <InputGroupButton
      size="icon-sm"
      variant={recording ? 'destructive' : 'outline'}
      title={recording ? 'Stop Recording' : 'Record Audio'}
      aria-label={recording ? 'Stop Recording' : 'Record Audio'}
      disabled={status === 'loading'}
      onClick={recording ? stop : start}
    >
      {recording ? <SquareIcon /> : status === 'loading' ? <Spinner /> : <MicIcon />}
    </InputGroupButton>
  );
}
