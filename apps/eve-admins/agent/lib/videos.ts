import { FatalError } from 'eve/workflow';
import { z } from 'zod';

import { env } from '@/env';

const videoJob = z.object({
  id: z.string(),
  status: z.string(),
  error: z.string().nullish(),
  unsigned_urls: z.array(z.string()).optional()
});

const baseUrl = 'https://openrouter.ai/api/v1/videos';
const headers = { Authorization: `Bearer ${env.OPENROUTER_API_KEY}`, 'content-type': 'application/json' };

interface VideoOptions {
  key: string;
  prompt: string;
  ratio: string;
  seconds: number;
  image?: string | null;
}

// Videos Take Minutes, so OpenRouter Returns a Job, and the Key Avoids Paying Twice
export async function createJob({ key, prompt, ratio, seconds, image }: VideoOptions) {
  const response = await fetch(baseUrl, {
    method: 'POST',
    headers: { ...headers, 'Idempotency-Key': key },
    body: JSON.stringify({
      model: env.OPENROUTER_VIDEO,
      prompt,
      aspect_ratio: ratio,
      duration: seconds,
      resolution: '720p',
      ...(image && { frame_images: [{ type: 'image_url', image_url: { url: image }, frame_type: 'first_frame' }] })
    })
  });
  const result = await response.json();
  if (!response.ok) throw new FatalError(result.error?.message ?? `Video not created with ${response.status}`);
  return videoJob.parse(result).id;
}

export async function getJob(id: string) {
  const response = await fetch(`${baseUrl}/${id}`, { headers });
  if (!response.ok) throw new Error(`Video not checked with ${response.status}`);
  return videoJob.parse(await response.json());
}

export async function downloadVideo(url: string) {
  const response = await fetch(url, { headers });
  if (!response.ok) throw new Error(`Video not downloaded with ${response.status}`);
  return new Uint8Array(await response.arrayBuffer());
}
