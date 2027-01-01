import { defineTool } from 'eve/tools';
import { z } from 'zod';

import { type Workspace, getRecord, getSection } from '@workspace/records/workspace';

export function readRecord(workspace: Workspace) {
  return defineTool({
    description: 'Read a whole record, such as the text of a document, the messages of a conversation, a file of the library or the history of a prospect.',
    inputSchema: z.object({
      section: z.enum(Object.keys(workspace.sections)),
      id: z.string()
    }),
    label: {
      start: ({ section }) => `Reading ${getSection(workspace, section).name}`
    },
    async execute({ section: name, id }, toolCtx) {
      // Obtain Record
      const section = getSection(workspace, name);
      const ctx = { ...toolCtx, ...(await workspace.open(toolCtx)) };
      const record = await getRecord(section, ctx, id);

      // Return Record
      return { ...section.toRow(record, ctx), ...(await section.read?.(ctx, record)) };
    }
  });
}
