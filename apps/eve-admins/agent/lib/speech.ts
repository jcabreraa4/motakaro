import { env } from '@/env';

export async function generateSpeech(model: string, text: string, voice: string, signal?: AbortSignal) {
  return await fetch('https://openrouter.ai/api/v1/audio/speech', {
    method: 'POST',
    headers: { authorization: `Bearer ${env.OPENROUTER_API_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({ model, voice, input: text, response_format: 'mp3' }),
    signal
  });
}
