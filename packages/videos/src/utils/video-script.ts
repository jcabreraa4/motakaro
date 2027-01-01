import { z } from 'zod';

const tone = z.enum(['light', 'dark', 'color']).describe('Background: white, black or the color of the brand. Alternate them between scenes');

const sceneSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('hook'), text: z.string().min(1).max(60).describe('Big statement or question, up to 8 words'), tone }),
  z.object({ kind: z.literal('phrase'), text: z.string().min(1).max(110).describe('One calm sentence, up to 16 words'), tone }),
  z.object({ kind: z.literal('cycle'), text: z.string().min(1).max(30).describe('Start of the sentence, such as "We run your"'), words: z.array(z.string().min(1).max(18)).min(2).max(5).describe('Endings that replace each other'), tone }),
  z.object({ kind: z.literal('list'), text: z.string().min(1).max(40).describe('Title'), items: z.array(z.string().min(1).max(36)).min(2).max(5), tone }),
  z.object({ kind: z.literal('image'), image: z.string().describe('Id of an image, generated or of the library'), text: z.string().max(60).optional().describe('Short caption'), tone }),
  z.object({ kind: z.literal('app'), text: z.string().min(1).max(40).describe('The agent working in the app of Motakaro, with this title. Only in the videos about Motakaro') }),
  z.object({ kind: z.literal('close'), text: z.string().max(40).optional().describe('Call to action below the logo'), tone: tone.exclude(['color']).describe('Background, where the logo is always readable') })
]);

export const videoScript = z.object({
  ratio: z.enum(['16:9', '1:1', '4:5', '9:16']).describe('LinkedIn posts look best in 4:5 or 1:1, and a website in 16:9'),
  music: z.enum(['warm', 'energetic', 'calm', 'none']).describe('None of them has voices'),
  color: z
    .string()
    .regex(/^#[0-9a-f]{6}$/i)
    .optional()
    .describe('Main color of the brand, like #016ff4. Only for other brands than Motakaro'),
  transition: z.enum(['slide', 'zoom', 'cut']).describe('How the scenes change: one pushes the other, the camera goes through the text, or a dry cut for the most sober ones'),
  background: z.enum(['gradient', 'plain']).describe('Behind the scenes: a soft gradient of the color of the brand that moves, or a plain color when there are many images'),
  scenes: z.array(sceneSchema).min(2).max(12).describe('In order, starting with a hook and ending with a close, one idea in each. They last 2 to 4 seconds a hook, 3 to 6 a phrase, 1 plus one for each word a cycle, 4 to 6 a list, 3 an image, 8 the app and 4 a close')
});

export type VideoScript = z.infer<typeof videoScript>;
export type VideoScene = VideoScript['scenes'][number];

// Resolved Before Playing
export interface VideoProps extends Record<string, unknown> {
  script: VideoScript;
  brand?: { name: string; logo?: string }; // Motakaro by Default
  images: Record<string, string>; // Links by Id
}
