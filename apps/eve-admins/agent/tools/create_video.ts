import { type ToolContext, defineTool } from 'eve/tools';
import { always } from 'eve/tools/approval';

import { api } from '@workspace/backend/_generated/api';
import { samePerson, withPermission } from '@workspace/records/utils/permission';
import { getVideoSeconds, videoInput } from '@workspace/videos/utils/video-input';
import { renderVideo } from '@workspace/videos/utils/video-sandbox';
import type { VideoScene } from '@workspace/videos/utils/video-script';

import { runConvex } from '@/agent/lib/convex';
import { readImageUrl, saveFile } from '@/agent/lib/multimedia';
import { workspace } from '@/agent/lib/records';

// For Those Without Preview
function toLine(scene: VideoScene) {
  const details = scene.kind === 'cycle' ? scene.words : scene.kind === 'list' ? scene.items : [];
  return [scene.text ?? scene.kind, details.join(', ')].filter(Boolean).join(': ');
}

async function obtainBrand(id: string | undefined, ctx: ToolContext) {
  if (!id) return undefined;
  const convex = await runConvex(ctx);
  const organization = await convex.query(api.organizations.get, { id });
  if (!organization) throw new Error('Organization not found');
  return { name: organization.name, logo: organization.logo };
}

async function obtainImages(scenes: VideoScene[], ctx: ToolContext) {
  const ids = scenes.flatMap((scene) => (scene.kind === 'image' ? scene.image : []));
  const links = await Promise.all(
    ids.map(async (id) => {
      const link = await readImageUrl(id, ctx);
      if (!link?.startsWith('https://')) throw new Error(`Image ${id} not found. An attached one has to be saved in the library first`);
      return [id, link] as const;
    })
  );
  return Object.fromEntries(links);
}

export default defineTool({
  description: 'Create a video with animated texts, images and music, in the style of Motakaro or of the brand of an organization. The user sees it playing before approving it, and the chat shows the result, so never write its link.',
  inputSchema: videoInput,
  label: {
    start: ({ name }) => `Creating ${name}`
  },
  approval: {
    request: withPermission(workspace, always()),
    response: samePerson(workspace),
    prompt: ({ input }) => [`Create the video ${input.name}? It lasts ${getVideoSeconds(input)} seconds, in ${input.ratio}.`, ...input.scenes.map(toLine)].join('\n')
  },
  async execute({ name, organizationId, ...script }, ctx) {
    // Obtain Brand and Images
    const [brand, images] = await Promise.all([obtainBrand(organizationId, ctx), obtainImages(script.scenes, ctx)]);

    // Create Video
    const data = await renderVideo({ script, brand, images });

    // Return Video
    return { id: await saveFile({ name, type: 'video/mp4', data }, ctx) };
  },
  toModelOutput: ({ id }) => ({ type: 'text', value: `The video is approved and created, and the user already sees it. Say it in one sentence, without its scenes. Its id is ${id}.` })
});
