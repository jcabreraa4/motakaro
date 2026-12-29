import { useEffect, useState } from 'react';

import { CheckIcon, CopyIcon, GitBranchIcon, SquareIcon, Volume2Icon } from 'lucide-react';

import { AgentsButton } from '@workspace/agents/components/agents-button';
import { useSpeech } from '@workspace/agents/hooks/use-speech';
import { speechText } from '@workspace/agents/utils/speech-text';
import { showError } from '@workspace/sentry/utils/show-error';
import { Spinner } from '@workspace/ui/components/spinner';

function CopyButton({ text }: { text: string }) {
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    if (!isCopied) return;
    const timeout = setTimeout(() => setIsCopied(false), 2000);
    return () => clearTimeout(timeout);
  }, [isCopied]);

  function handleCopy() {
    navigator.clipboard
      .writeText(text)
      .then(() => setIsCopied(true))
      .catch(showError);
  }

  return (
    <AgentsButton
      label="Copy"
      onClick={handleCopy}
    >
      {isCopied ? <CheckIcon /> : <CopyIcon />}
    </AgentsButton>
  );
}

function SpeechButton({ text, onSpeak }: { text: string; onSpeak: (text: string) => Promise<Blob> }) {
  const { status, start, stop } = useSpeech(onSpeak);
  const speech = speechText(text);

  return (
    <AgentsButton
      label={status === 'idle' ? 'Read' : 'Stop'}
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
          label="Branch"
          onClick={onBranch}
        >
          <GitBranchIcon />
        </AgentsButton>
      )}
    </div>
  );
}
