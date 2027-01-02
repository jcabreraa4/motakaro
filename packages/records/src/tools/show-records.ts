import { defineTool } from 'eve/tools';
import { z } from 'zod';

import { type Workspace, getSection } from '@workspace/records/workspace';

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
    async execute({ section: name, ids }, toolCtx) {
      const section = getSection(workspace, name);
      const ctx = { ...toolCtx, ...(await workspace.open(toolCtx)) };
      const records = await Promise.all(ids.map((id) => section.get(ctx, id)));
      return { records: records.flatMap((record) => (record ? [section.toRow(record, ctx)] : [])) };
    },
    toModelOutput: () => ({ type: 'text', value: 'The user already sees them with their names and dates. Finish with one short sentence, without listing them again.' })
  });
}
