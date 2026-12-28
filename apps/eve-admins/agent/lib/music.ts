import { env } from '@/env';

interface MusicChunk {
  choices?: { delta: { audio?: { data?: string } } }[];
}

export async function generateMusic(prompt: string, signal?: AbortSignal) {
  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: { authorization: `Bearer ${env.OPENROUTER_API_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({ model: env.OPENROUTER_MUSIC, modalities: ['audio', 'text'], stream: true, messages: [{ role: 'user', content: prompt }] }),
    signal
  });
  if (!response.ok) throw new Error(`Music failed with ${response.status}`);

  // Songs Only Come as a Stream, in One or More Pieces
  const lines = (await response.text()).split('\n').filter((line) => line.startsWith('data: {'));
  const chunks = lines.map((line) => JSON.parse(line.slice(6)) as MusicChunk);
  const song = Buffer.concat(chunks.map(({ choices }) => Buffer.from(choices?.[0]?.delta.audio?.data ?? '', 'base64')));
  if (song.length === 0) throw new Error('Music came without audio');
  return new Uint8Array(song);
}
