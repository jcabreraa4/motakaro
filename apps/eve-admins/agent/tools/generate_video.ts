import { type WorkflowStepToolContext, defineWorkflowTool } from 'eve/tools';
import { always } from 'eve/tools/approval';
import { FatalError, sleep } from 'eve/workflow';
import { z } from 'zod';

import { samePerson, withPermission } from '@workspace/records/utils/permission';

import { readImageUrl, saveFile } from '@/agent/lib/multimedia';
import { workspace } from '@/agent/lib/records';
import { createJob, downloadVideo, getJob } from '@/agent/lib/videos';

const inputSchema = z.object({
  name: z.string().describe('Short title in the language of the user'),
  prompt: z.string().describe('What happens in the video, with style, camera, sound and the exact words to say'),
  ratio: z.enum(['1:1', '3:4', '9:16', '4:3', '16:9']).describe('LinkedIn posts look best in 1:1 or 3:4. To animate an image, the closest to its own'),
  seconds: z.number().int().min(4).max(15).describe('Every second costs money, so use 5 unless the user asks for more'),
  source: z.string().optional().describe('Only to animate an image: id of a generated image or path of an attached one')
});

async function startVideo({ prompt, ratio, seconds, source }: z.infer<typeof inputSchema>, ctx: WorkflowStepToolContext) {
  'use step';

  // Obtain Source
  const image = source ? await readImageUrl(source, ctx) : undefined;
  if (source && !image) throw new FatalError('Source image not found');

  // Start Video
  return await createJob({ key: `${ctx.session.id}:${ctx.callId}`, prompt, ratio, seconds, image });
}

async function checkVideo(id: string) {
  'use step';
  const { status, error, unsigned_urls } = await getJob(id);
  if (['failed', 'cancelled', 'expired'].includes(status)) throw new FatalError(error ?? `Video ${status}`);
  return status === 'completed' ? unsigned_urls?.[0] : undefined;
}

async function saveVideo(name: string, url: string, ctx: WorkflowStepToolContext) {
  'use step';
  return await saveFile({ name, type: 'video/mp4', data: await downloadVideo(url) }, ctx);
}

export default defineWorkflowTool({
  description: 'Generate a short video with sound, or animate an image. The user approves the cost before it starts and the chat shows the result, so never write its link.',
  inputSchema,
  label: {
    start: ({ name }) => `Creating ${name}`
  },
  approval: {
    request: withPermission(workspace, always()),
    response: samePerson(workspace),
    prompt: ({ input }) => `Create the video ${input.name}? It lasts ${input.seconds} seconds, in ${input.ratio}.`
  },
  async execute(input, ctx) {
    'use workflow';
    const id = await startVideo(input, ctx);

    const stopped = new Promise((resolve) => ctx.abortSignal.addEventListener('abort', resolve, { once: true }));

    // Wait Without Server
    let url: string | undefined;
    while (!url) {
      await Promise.race([sleep('10s'), stopped]);
      ctx.abortSignal.throwIfAborted();
      url = await checkVideo(id);
    }

    // Return Video
    return { id: await saveVideo(input.name, url, ctx) };
  },
  toModelOutput: ({ id }) => ({ type: 'text', value: `The user already sees the video. Its id is ${id}.` })
});
