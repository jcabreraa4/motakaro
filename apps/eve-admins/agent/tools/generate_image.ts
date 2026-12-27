import { createOpenRouter } from '@openrouter/ai-sdk-provider';
import { generateImage } from 'ai';
import { defineTool } from 'eve/tools';
import { never } from 'eve/tools/approval';
import { z } from 'zod';

import { withPermission } from '@workspace/records/utils/permission';

import { readImage, saveFile } from '@/agent/lib/multimedia';
import { workspace } from '@/agent/lib/records';
import { env } from '@/env';

const openrouter = createOpenRouter();

export default defineTool({
  description: 'Generate an image or edit an existing one. The chat shows the result to the user, so never write its link.',
  inputSchema: z.object({
    name: z.string().describe('Short title in the language of the user'),
    prompt: z.string().describe('What to draw or change, with style, colors and the exact text to write'),
    ratio: z.enum(['1:1', '4:5', '2:3', '9:16', '3:2', '16:9']).describe('LinkedIn posts look best in 4:5 or 1:1'),
    source: z.string().optional().describe('Only to edit: id of a generated image or path of an attached one')
  }),
  label: {
    start: ({ name }) => `Creating ${name}`
  },
  approval: withPermission(workspace, never()),
  async execute({ name, prompt, ratio, source }, ctx) {
    // Obtain Source
    const original = source && (await readImage(source, ctx));
    if (source && !original) throw new Error('Source image not found');

    // Generate Image
    const { image } = await generateImage({
      model: openrouter.imageModel(env.OPENROUTER_IMAGE),
      prompt: original ? { text: prompt, images: [original] } : prompt,
      aspectRatio: ratio,
      abortSignal: ctx.abortSignal
    });

    // Return Image
    return { id: await saveFile({ name, type: image.mediaType, data: image.uint8Array }, ctx) };
  },
  toModelOutput: ({ id }) => ({ type: 'text', value: `The user already sees the image. Its id is ${id}.` })
});
