import { defineTool } from 'eve/tools';
import { always } from 'eve/tools/approval';
import { z } from 'zod';

import { samePerson, withPermission } from '@workspace/records/utils/permission';
import { toPlural } from '@workspace/records/utils/plural';
import { runEach } from '@workspace/records/utils/run-each';
import { type Workspace, getRecord, getSection } from '@workspace/records/workspace';

export function removeRecord(workspace: Workspace) {
  const names = Object.keys(workspace.sections).filter((name) => workspace.sections[name]!.remove);

  return defineTool({
    description: 'Delete one or several records of a section, or cancel them in the case of meetings. The user approves it before, so do not ask for permission.',
    inputSchema: z.object({
      section: z.enum(names),
      ids: z.array(z.string()).min(1).max(50),
      reason: z.string().describe('Only for meetings, the attendees read it. Empty for the rest')
    }),
    label: {
      start: ({ section }) => `Deleting ${getSection(workspace, section).name}`
    },
    approval: {
      request: withPermission(workspace, always()),
      response: samePerson(workspace),
      prompt: ({ input: { section, ids } }) => {
        const { name } = getSection(workspace, section);
        return `${section === 'meetings' ? 'Cancel' : 'Delete'} ${ids.length > 1 ? `these ${toPlural(name, ids.length)}` : `this ${name}`}?`;
      }
    },
    async execute({ section: name, ids, reason }, toolCtx) {
      const section = getSection(workspace, name);
      const ctx = { ...toolCtx, ...(await workspace.open(toolCtx)) };
      const { done, failed } = await runEach(ids, async (id) => section.remove!(ctx, await getRecord(section, ctx, id), reason));
      return failed ? { done: done.length, failed } : 'Done';
    }
  });
}
