import { env } from '@/env';

// Skip Noises and Filler Words
const provider = { options: { elevenlabs: { tag_audio_events: false, no_verbatim: true } } };

export async function transcribeAudio(audio: Uint8Array, format: string, signal?: AbortSignal) {
  const data = Buffer.from(audio).toString('base64');
  return await fetch('https://openrouter.ai/api/v1/audio/transcriptions', {
    method: 'POST',
    headers: { authorization: `Bearer ${env.OPENROUTER_API_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({ model: env.OPENROUTER_TRANSCRIPTION, input_audio: { data, format }, provider }),
    signal
  });
}
