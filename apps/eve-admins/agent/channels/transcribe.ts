import { captureException, flush } from '@sentry/node-core/light';
import { POST, defineChannel } from 'eve/channels';

import { clerkAuth, cors } from '@/agent/lib/clerk';
import { env } from '@/env';

// Formats Recorded by Browsers
const formats: Record<string, string> = {
  'audio/webm': 'webm',
  'audio/ogg': 'ogg',
  'audio/mp4': 'm4a'
};

// Skip Noises and Filler Words
const provider = { options: { elevenlabs: { tag_audio_events: false, no_verbatim: true } } };

export default defineChannel({
  cors,
  routes: [
    POST('/eve/v1/transcribe/audio', async (request) => {
      // Verify Identity
      const caller = await clerkAuth(request);
      if (!caller) return Response.json({ error: 'Unauthorized' }, { status: 401 });

      // Check Format
      const format = formats[request.headers.get('content-type')?.split(';')[0] ?? ''];
      if (!format) return Response.json({ error: 'Unsupported format' }, { status: 415 });

      // Transcribe Audio
      const data = Buffer.from(await request.arrayBuffer()).toString('base64');
      const response = await fetch('https://openrouter.ai/api/v1/audio/transcriptions', {
        method: 'POST',
        headers: { authorization: `Bearer ${env.OPENROUTER_API_KEY}`, 'content-type': 'application/json' },
        body: JSON.stringify({ model: env.OPENROUTER_TRANSCRIPTION, input_audio: { data, format }, provider })
      });
      if (!response.ok) {
        console.error('Transcription failed', response.status, await response.text());
        captureException(new Error(`Transcription failed with ${response.status}`));
        await flush(2000);
        return Response.json({ error: 'Transcription failed' }, { status: 502 });
      }

      // Return Text
      const { text } = (await response.json()) as { text: string };
      return Response.json({ text: text.trim() });
    })
  ]
});
