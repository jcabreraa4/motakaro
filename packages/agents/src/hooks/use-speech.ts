import { useEffect, useEffectEvent, useRef, useState } from 'react';

import { useAgents } from '@workspace/agents/hooks/use-agents';
import { showError } from '@workspace/sentry/utils/show-error';

// Only One Answer Is Read at a Time
const current = { stop: () => {} };

export function useSpeech(onSpeak: (text: string) => Promise<Blob>) {
  const { open } = useAgents();
  const [status, setStatus] = useState<'idle' | 'loading' | 'playing'>('idle');
  const contextRef = useRef<AudioContext>(null);

  // Stop Reading on Close
  const handleClose = useEffectEvent(() => stop());
  useEffect(() => () => handleClose(), [open]);

  async function start(text: string) {
    current.stop();
    current.stop = stop;

    // Opened on Click, Since Safari Blocks Later Sounds
    const context = new AudioContext();
    contextRef.current = context;
    setStatus('loading');

    try {
      const audio = await onSpeak(text);
      const buffer = await context.decodeAudioData(await audio.arrayBuffer());
      if (contextRef.current !== context) return;

      // Play Audio
      const source = new AudioBufferSourceNode(context, { buffer });
      source.connect(context.destination);
      source.onended = stop;
      source.start();
      setStatus('playing');
    } catch (error) {
      if (contextRef.current !== context) return;
      stop();
      showError(error);
    }
  }

  function stop() {
    contextRef.current?.close();
    contextRef.current = null;
    setStatus('idle');
  }

  return { status, start, stop };
}
