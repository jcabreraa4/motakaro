import { defineTool } from 'eve/tools';
import { never } from 'eve/tools/approval';
import { z } from 'zod';

import { withPermission } from '@workspace/records/utils/permission';

import { saveFile } from '@/agent/lib/multimedia';
import { workspace } from '@/agent/lib/records';
import { generateSpeech } from '@/agent/lib/speech';
import { env } from '@/env';

export default defineTool({
  description: 'Generate an audio of a voice reading a text. The chat shows the result to the user, so never write its link.',
  inputSchema: z.object({
    name: z.string().describe('Short title in the language of the user'),
    text: z.string().max(5000).describe('Exact words to say, without titles, notes or formatting'),
    voice: z.enum(['sarah', 'george']).describe('sarah is a woman and george is a man')
  }),
  label: {
    start: ({ name }) => `Creating ${name}`
  },
  approval: withPermission(workspace, never()),
  async execute({ name, text, voice }, ctx) {
    // Generate Audio
    const response = await generateSpeech(env.OPENROUTER_AUDIO, text, voice, ctx.abortSignal);
    if (!response.ok) throw new Error(`Speech failed with ${response.status}`);

    // Return Audio
    return { id: await saveFile({ name, type: 'audio/mpeg', data: new Uint8Array(await response.arrayBuffer()) }, ctx) };
  },
  toModelOutput: ({ id }) => ({ type: 'text', value: `The user already hears the audio. Its id is ${id}.` })
});
