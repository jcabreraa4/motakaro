import { captureException, flush } from '@sentry/node-core/light';
import { POST, defineChannel } from 'eve/channels';

import { clerkAuth, cors } from '@/agent/lib/clerk';
import { generateSpeech } from '@/agent/lib/speech';
import { env } from '@/env';

export default defineChannel({
  cors,
  routes: [
    POST('/eve/v1/speak/text', async (request) => {
      // Verify Identity
      const caller = await clerkAuth(request);
      if (!caller) return Response.json({ error: 'Unauthorized' }, { status: 401 });

      // Read Text Aloud
      const { text } = (await request.json()) as { text: string };
      const response = await generateSpeech(env.OPENROUTER_SPEECH, text, env.OPENROUTER_VOICE);
      if (!response.ok) {
        console.error('Speech failed', response.status, await response.text());
        captureException(new Error(`Speech failed with ${response.status}`));
        await flush(2000);
        return Response.json({ error: 'Speech failed' }, { status: 502 });
      }

      // Return Audio
      return new Response(response.body, { headers: { 'content-type': 'audio/mpeg' } });
    })
  ]
});
