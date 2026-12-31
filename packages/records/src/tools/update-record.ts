import { defineTool } from 'eve/tools';
import { z } from 'zod';

import { withoutDashes } from '@workspace/records/utils/fields';
import { withPermission } from '@workspace/records/utils/permission';
import { recordSchema } from '@workspace/records/utils/record-schema';
import { type Workspace, getRecord, getSection } from '@workspace/records/workspace';

// Private to the Person
const internalFields = ['starred', 'clientStarred', 'read'];

export function updateRecord(workspace: Workspace) {
  return defineTool({
    description: 'Change some fields of a record. The user sees it in the chat, and approves it before when it reaches someone else, so do not ask for permission.',
    inputSchema: withoutDashes(z.object({ id: z.string(), record: recordSchema(workspace, 'update') })),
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
        const access = await workspace.open({ session });
        const record = await getRecord(section, access, toolInput.id);
        return workspace.isShared(record) || workspace.isShared(data) ? 'user-approval' : 'not-applicable';
      }),
      prompt: ({ input }) => {
        const { section: name, ...data } = input.record;
        const section = getSection(workspace, name);
        return section.update?.toPrompt?.(data) ?? `Update this ${section.name}?`;
      }
    },
    async execute({ id, record: { section: name, ...data } }, toolCtx) {
      if (Object.keys(data).length === 0) throw new Error('No changes given');

      // Update Record
      const section = getSection(workspace, name);
      const ctx = { ...toolCtx, ...(await workspace.open(toolCtx)) };
      const status = await section.update!.run(ctx, await getRecord(section, ctx, id), data);
      if (status) return { section: name, id, status };

      // Return Record
      return { section: name, id, record: section.toRow(await getRecord(section, ctx, id), ctx) };
    }
  });
}
