import { useEffect, useState } from 'react';

import { CheckIcon, CopyIcon, GitBranchIcon, SquareIcon, Volume2Icon } from 'lucide-react';

import { AgentsButton } from '@workspace/agents/components/agents-button';
import { useSpeech } from '@workspace/agents/hooks/use-speech';
import { speechText } from '@workspace/agents/utils/speech-text';
import { showError } from '@workspace/sentry/utils/show-error';
import { Spinner } from '@workspace/ui/components/spinner';

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timeout = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timeout);
  }, [copied]);

  function handleCopy() {
    navigator.clipboard
      .writeText(text)
      .then(() => setCopied(true))
      .catch(showError);
  }

  return (
    <AgentsButton
      label="Copy"
      onClick={handleCopy}
    >
      {copied ? <CheckIcon /> : <CopyIcon />}
    </AgentsButton>
  );
}

function SpeechButton({ text, onSpeak }: { text: string; onSpeak: (text: string) => Promise<Blob> }) {
  const { status, start, stop } = useSpeech(onSpeak);
  const speech = speechText(text);

  return (
    <AgentsButton
      label={status === 'idle' ? 'Read Aloud' : 'Stop Reading'}
      disabled={!speech}
      onClick={() => (status === 'idle' ? start(speech) : stop())}
    >
      {status === 'playing' ? <SquareIcon /> : status === 'loading' ? <Spinner /> : <Volume2Icon />}
    </AgentsButton>
  );
}

interface AgentsActionsProps {
  text: string;
  onSpeak: (text: string) => Promise<Blob>;
  onBranch?: () => void;
}

export function AgentsActions({ text, onSpeak, onBranch }: AgentsActionsProps) {
  return (
    <div className="-ml-2 flex gap-1">
      <CopyButton text={text} />
      <SpeechButton
        text={text}
        onSpeak={onSpeak}
      />
      {onBranch && (
        <AgentsButton
          label="Branch in a new Thread"
          onClick={onBranch}
        >
          <GitBranchIcon />
        </AgentsButton>
      )}
    </div>
  );
}
