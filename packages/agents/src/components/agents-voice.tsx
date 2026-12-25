import { MicIcon, SquareIcon } from 'lucide-react';

import { useRecorder } from '@workspace/agents/hooks/use-recorder';
import { InputGroupButton } from '@workspace/ui/components/input-group';
import { Spinner } from '@workspace/ui/components/spinner';

interface AgentsVoiceProps {
  onTranscribe: (audio: Blob) => Promise<string>;
  onText: (text: string) => void;
}

export function AgentsVoice({ onTranscribe, onText }: AgentsVoiceProps) {
  const { status, start, stop } = useRecorder({ onTranscribe, onText });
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
