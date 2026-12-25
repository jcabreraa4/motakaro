import { useEffect, useEffectEvent, useRef, useState } from 'react';

import { captureException } from '@sentry/nextjs';
import { toast } from 'sonner';

import { useAgents } from '@workspace/agents/hooks/use-agents';
import { recordAudio } from '@workspace/agents/utils/record-audio';
import { showError } from '@workspace/sentry/utils/show-error';

// Vercel Rejects Bodies Over 4.5 MB
const maxTime = 5 * 60 * 1000;

const silence = Array<number>(200).fill(0);

interface RecorderOptions {
  onTranscribe: (audio: Blob) => Promise<string>;
  onText: (text: string) => void;
}

export function useRecorder({ onTranscribe, onText }: RecorderOptions) {
  const { open } = useAgents();
  const [status, setStatus] = useState<'idle' | 'loading' | 'recording'>('idle');
  const [levels, setLevels] = useState(silence);
  const stopRef = useRef<() => Promise<Blob>>(null);
  const closedRef = useRef(false);

  // Release the Microphone on Close
  const handleClose = useEffectEvent(() => void stop());
  useEffect(() => {
    closedRef.current = !open;
    return () => {
      closedRef.current = true;
      handleClose();
    };
  }, [open]);

  function record(stream: MediaStream) {
    let finished = false;
    let preview = Promise.resolve('');

    // Preview Parts in Order While Recording
    async function previewPart(previous: Promise<string>, audio: Blob) {
      const written = await previous;
      if (finished) return written;
      const part = await onTranscribe(audio).catch(() => '');
      const text = `${written} ${part}`.trim();
      if (!finished) onText(text);
      return text;
    }

    const stopAudio = recordAudio(stream, {
      onPart: (audio) => (preview = previewPart(preview, audio)),
      onLevel: (level) => setLevels((levels) => [...levels.slice(1), level])
    });

    const timer = setTimeout(stop, maxTime);
    stream.getTracks().forEach((track) => (track.onended = stop));
    stopRef.current = () => {
      finished = true;
      clearTimeout(timer);
      return stopAudio();
    };
  }

  async function start() {
    setStatus('loading');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      // Closed While Asking for Permission
      if (closedRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return setStatus('idle');
      }

      record(stream);
      setStatus('recording');
    } catch (error) {
      setStatus('idle');
      toast.error('Microphone not available.');

      // Without Permission or Microphone Is Expected
      const { name } = error as Error;
      if (name !== 'NotAllowedError' && name !== 'NotFoundError') captureException(error);
    }
  }

  // Replace the Preview With the Whole Recording
  async function stop() {
    const stopAudio = stopRef.current;
    if (!stopAudio) return false;

    stopRef.current = null;
    setStatus('loading');
    try {
      const text = await onTranscribe(await stopAudio());
      onText(text);
      if (!text) toast.info('No speech detected.');
      return true;
    } catch (error) {
      showError(error);
      return false;
    } finally {
      setStatus('idle');
      setLevels(silence);
    }
  }

  return { status, levels, start, stop };
}
