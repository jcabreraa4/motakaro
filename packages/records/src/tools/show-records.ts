import { defineTool } from 'eve/tools';
import { z } from 'zod';

import { isTelegram } from '@workspace/records/utils/medium';
import type { Workspace } from '@workspace/records/workspace';

export function showRecords(workspace: Workspace) {
  return defineTool({
    description: 'Show records in the chat as cards, which the user can open, join or change. Use it whenever they ask to see or find something, instead of writing a list.',
    inputSchema: z.object({
      section: z.enum(Object.keys(workspace.sections)),
      ids: z.array(z.string()).min(1).max(20).describe('Only the ones that answer the question, in order')
    }),
    label: {
      start: ({ section }) => `Showing ${section}`
    },
    execute: async (_, ctx) => (isTelegram(ctx) ? 'There are no cards in Telegram. Write them in a list, or in a table of two or three short columns, with their name and what matters.' : 'The user already sees them with their names and dates. Finish with one short sentence, without listing them again.')
  });
}
