import { useEffect, useRef, useState } from 'react';

import { toast } from 'sonner';

// Vercel Rejects Bodies Over 4.5 MB
const maxTime = 5 * 60 * 1000;
const audioBitsPerSecond = 32000;

interface RecorderOptions {
  onTranscribe: (audio: Blob) => Promise<string>;
  onText: (text: string) => void;
}

export function useRecorder({ onTranscribe, onText }: RecorderOptions) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'recording'>('idle');
  const recorderRef = useRef<MediaRecorder>(null);
  const closedRef = useRef(false);

  // Release the Microphone on Close
  useEffect(() => {
    closedRef.current = false;
    return () => {
      closedRef.current = true;
      recorderRef.current?.stream.getTracks().forEach((track) => track.stop());
    };
  }, []);

  function handleAudio(audio: Blob) {
    if (closedRef.current) return;
    setStatus('loading');
    onTranscribe(audio)
      .then((text) => (text ? onText(text) : toast.info('No speech was detected.')))
      .catch(() => toast.error('An internal error has occurred.'))
      .finally(() => setStatus('idle'));
  }

  async function start() {
    setStatus('loading');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream, { audioBitsPerSecond });
      recorderRef.current = recorder;

      // Closed While Asking for Permission
      if (closedRef.current) return stream.getTracks().forEach((track) => track.stop());

      const chunks: Blob[] = [];
      const timer = setTimeout(stop, maxTime);
      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = () => {
        clearTimeout(timer);
        stream.getTracks().forEach((track) => track.stop());
        // Firefox Only Tells the Format in the Chunks
        handleAudio(new Blob(chunks, { type: chunks[0]?.type }));
      };

      recorder.start();
      setStatus('recording');
    } catch {
      setStatus('idle');
      toast.error('Microphone not available.');
    }
  }

  function stop() {
    if (recorderRef.current?.state === 'recording') recorderRef.current.stop();
  }

  return { status, start, stop };
}
