import { createOpenRouter } from '@openrouter/ai-sdk-provider';
import { generateImage } from 'ai';
import type { GeneratedFile } from 'ai';
import { type ToolContext, defineTool } from 'eve/tools';
import { z } from 'zod';

import { api } from '@workspace/backend/_generated/api';

import { runConvex } from '@/agent/lib/convex';
import { env } from '@/env';

const openrouter = createOpenRouter();

// Attached Images Are in the Sandbox, Generated Ones in the App
async function readImage(source: string, ctx: ToolContext) {
  if (source.startsWith('/')) {
    const sandbox = await ctx.getSandbox();
    return await sandbox.readBinaryFile({ path: source });
  }

  const convex = await runConvex(ctx);
  const file = await convex.query(api.multimedia.get, { id: source });
  return file?.url;
}

// Images Belong to the Thread, so They Are Removed With It
async function saveImage(image: GeneratedFile, name: string, ctx: ToolContext) {
  const convex = await runConvex(ctx);
  const sessionId = ctx.session.parent?.rootSessionId ?? ctx.session.id; // Subagents Have Their Own Session
  const thread = await convex.query(api.threads.get, { sessionId });
  if (!thread) throw new Error('Thread not found');

  // Upload Image
  const type = image.mediaType;
  const { key, url } = await convex.mutation(api.multimedia.sharedPrivateUpload, {});
  const response = await fetch(url, { method: 'PUT', headers: { 'content-type': type }, body: Buffer.from(image.uint8Array) });
  if (!response.ok) throw new Error(`Upload failed with ${response.status}`);
  await convex.mutation(api.multimedia.sharedPrivateSync, { key });

  // Create File
  return await convex.mutation(api.multimedia.create, {
    name: `${name}.${type.split('/')[1]}`,
    key,
    bucket: 'private',
    type,
    size: image.uint8Array.length,
    target: thread._id
  });
}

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
    return { id: await saveImage(image, name, ctx) };
  },
  toModelOutput: ({ id }) => ({ type: 'text', value: `The user already sees the image. Its id is ${id}.` })
});
