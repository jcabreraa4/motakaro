import { z } from 'zod';

import { videoScript } from '@workspace/videos/utils/video-script';
import { getTimeline } from '@workspace/videos/utils/video-timeline';

export const getVideoSeconds = (script: z.infer<typeof videoScript>) => {
  const { durationInFrames, fps } = getTimeline(script);
  return Math.round(durationInFrames / fps);
};

// What the Agent Writes
export const videoInput = videoScript
  .extend({
    name: z.string().describe('Short title in the language of the user'),
    seconds: z.number().int().min(6).max(60).describe('Length, 20 unless they ask for another'),
    organizationId: z.string().optional().describe('Organization of the video, which gives the name and the logo. Omit it for Motakaro')
  })
  .superRefine(({ seconds, ...script }, ctx) => {
    const length = getVideoSeconds(script);
    if (length > seconds * 1.15) ctx.addIssue({ code: 'custom', path: ['scenes'], message: `These scenes last ${length} seconds and not ${seconds}, so remove or shorten some` });
  });
