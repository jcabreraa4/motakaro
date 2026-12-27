import { defineTool } from 'eve/tools';
import { always } from 'eve/tools/approval';
import { z } from 'zod';

import { withPermission } from '@workspace/records/utils/permission';
import { type Workspace, getRecord, getSection } from '@workspace/records/workspace';

export function removeRecord(workspace: Workspace) {
  const names = Object.keys(workspace.sections).filter((name) => workspace.sections[name]!.remove);

  return defineTool({
    description: 'Delete a record, or cancel it in the case of meetings. The user approves it before, so do not ask for permission.',
    inputSchema: z.object({
      section: z.enum(names),
      id: z.string(),
      reason: z.string().describe('Only for meetings, the attendees read it. Empty for the rest')
    }),
    label: {
      start: ({ section }) => `Deleting ${getSection(workspace, section).name}`
    },
    approval: {
      request: withPermission(workspace, always()),
      prompt: ({ input }) => `${input.section === 'meetings' ? 'Cancel' : 'Delete'} this ${getSection(workspace, input.section).name}?`
    },
    async execute({ section: name, id, reason }, toolCtx) {
      const section = getSection(workspace, name);
      const ctx = { ...toolCtx, ...(await workspace.open(toolCtx)) };
      await section.remove!(ctx, await getRecord(section, ctx, id), reason);
      return 'Done';
    }
  });
}
