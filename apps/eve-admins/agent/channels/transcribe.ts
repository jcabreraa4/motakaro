import { captureException, flush } from '@sentry/node-core/light';
import { POST, defineChannel } from 'eve/channels';

import { clerkAuth, cors } from '@/agent/lib/clerk';
import { transcribeAudio } from '@/agent/lib/transcription';

// Formats Recorded by Browsers
const formats: Record<string, string> = {
  'audio/webm': 'webm',
  'audio/ogg': 'ogg',
  'audio/mp4': 'm4a'
};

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
      const response = await transcribeAudio(new Uint8Array(await request.arrayBuffer()), format);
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
