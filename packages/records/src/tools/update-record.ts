import { defineTool } from 'eve/tools';
import { z } from 'zod';

import { withoutDashes } from '@workspace/records/utils/fields';
import { samePerson, withPermission } from '@workspace/records/utils/permission';
import { toPlural } from '@workspace/records/utils/plural';
import { recordSchema } from '@workspace/records/utils/record-schema';
import { runEach } from '@workspace/records/utils/run-each';
import { type Workspace, getRecord, getSection } from '@workspace/records/workspace';

const ids = z.array(z.string()).min(1).max(50).describe('Several only when all of them change to the same');

// Private to the Person
const internalFields = ['starred', 'clientStarred', 'read'];

export function updateRecord(workspace: Workspace) {
  return defineTool({
    description: 'Change some fields of a record, or the same fields of several at once. The user sees it in the chat, and approves it before when it reaches someone else, so do not ask for permission.',
    inputSchema: withoutDashes(z.object({ ids, record: recordSchema(workspace, 'update') })),
    label: {
      start: ({ record }) => `Updating ${getSection(workspace, record.section).name}`
    },
    approval: {
      request: withPermission(workspace, async ({ session, toolInput }) => {
        if (!toolInput) return 'user-approval';
        const { section: name, ...data } = toolInput.record;
        const section = getSection(workspace, name);
        if (section.update?.isSensitive?.(data)) return 'user-approval';
        if (Object.keys(data).every((field) => internalFields.includes(field) || (field === 'note' && !section.hasSharedNote))) return 'not-applicable';

        // Before and After the Change
        if (workspace.isShared(data)) return 'user-approval';
        const access = await workspace.open({ session });
        const records = await Promise.all(toolInput.ids.map((id) => getRecord(section, access, id)));
        return records.some(workspace.isShared) ? 'user-approval' : 'not-applicable';
      }),
      response: samePerson(workspace),
      prompt: ({ input }) => {
        const { section: name, ...data } = input.record;
        const section = getSection(workspace, name);
        return section.update?.toPrompt?.(data) ?? `Update ${input.ids.length > 1 ? `these ${toPlural(section.name, input.ids.length)}` : `this ${section.name}`}?`;
      }
    },
    async execute({ ids, record: { section: name, ...data } }, toolCtx) {
      if (Object.keys(data).length === 0) throw new Error('No changes given');

      // Check Special Changes
      const section = getSection(workspace, name);
      if (ids.length > 1 && section.update?.toPrompt?.(data)) throw new Error('This change is only for one record at a time');

      // Update Records
      const ctx = { ...toolCtx, ...(await workspace.open(toolCtx)) };
      const { done, failed } = await runEach(ids, async (id) => {
        const status = await section.update!.run(ctx, await getRecord(section, ctx, id), data);
        return status ? { id, status } : section.toRow(await getRecord(section, ctx, id), ctx);
      });

      // Return Records
      return { section: name, ids: done.map(({ id }) => id), records: done.map(({ result }) => result), failed };
    }
  });
}
