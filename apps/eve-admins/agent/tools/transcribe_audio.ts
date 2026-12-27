import { defineTool } from 'eve/tools';
import { z } from 'zod';

import { transcribeAudio } from '@/agent/lib/transcription';

// Other Names of the Same Formats
const formats: Record<string, string> = { mp4: 'm4a', oga: 'ogg', opus: 'ogg' };

export default defineTool({
  description: 'Transcribe an audio attached to the thread. It returns only the words, not the tone, the music or who speaks.',
  inputSchema: z.object({
    path: z.string().describe('Path of the attached audio')
  }),
  label: {
    start: ({ path }) => `Transcribe ${path.split('/').pop()}`
  },
  async execute({ path }, ctx) {
    // Obtain Audio
    const sandbox = await ctx.getSandbox();
    const audio = await sandbox.readBinaryFile({ path, signal: ctx.abortSignal });
    if (!audio) throw new Error('Audio not found');

    // Transcribe Audio
    const extension = path.split('.').pop()!.toLowerCase();
    const response = await transcribeAudio(audio, formats[extension] ?? extension, ctx.abortSignal);
    if (!response.ok) throw new Error(`Transcription failed with ${response.status}`);

    // Return Text
    const { text } = (await response.json()) as { text: string };
    return { text: text.trim() };
  }
});
