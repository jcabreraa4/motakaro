import { defineTool } from 'eve/tools';
import { never } from 'eve/tools/approval';
import { z } from 'zod';

import { withPermission } from '@workspace/records/utils/permission';

import { saveFile } from '@/agent/lib/multimedia';
import { generateMusic } from '@/agent/lib/music';
import { workspace } from '@/agent/lib/records';

export default defineTool({
  description: 'Generate a song or background music. The chat shows the result to the user, so never write its link.',
  inputSchema: z.object({
    name: z.string().describe('Short title in the language of the user'),
    prompt: z.string().describe('Style, mood, instruments and length, from 45 seconds to 5 minutes. Say that it is instrumental, or the language and lyrics to sing')
  }),
  label: {
    start: ({ name }) => `Creating ${name}`
  },
  approval: withPermission(workspace, never()),
  async execute({ name, prompt }, ctx) {
    // Generate Music
    const data = await generateMusic(prompt, ctx.abortSignal);

    // Return Music
    return { id: await saveFile({ name, type: 'audio/mpeg', data }, ctx) };
  },
  toModelOutput: ({ id }) => ({ type: 'text', value: `The user already hears the music. Its id is ${id}.` })
});
