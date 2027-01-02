import { defineTool } from 'eve/tools';
import { z } from 'zod';

import { withoutDashes } from '@workspace/records/utils/fields';
import { samePerson, withPermission } from '@workspace/records/utils/permission';
import { recordSchema } from '@workspace/records/utils/record-schema';
import { type Workspace, getRecord, getSection } from '@workspace/records/workspace';

export function createRecord(workspace: Workspace) {
  return defineTool({
    description: 'Create a record in the app. The user sees it in the chat, and approves it before when it reaches someone else, so do not ask for permission.',
    inputSchema: withoutDashes(z.object({ record: recordSchema(workspace, 'create') })),
    label: {
      start: ({ record }) => `Creating ${getSection(workspace, record.section).name}`
    },
    approval: {
      request: withPermission(workspace, ({ toolInput }) => {
        if (!toolInput) return 'user-approval';
        const { section, ...data } = toolInput.record;
        return getSection(workspace, section).create?.isSensitive?.(data) || workspace.isShared(data) ? 'user-approval' : 'not-applicable';
      }),
      response: samePerson(workspace),
      prompt: ({ input }) => `Create this ${getSection(workspace, input.record.section).name}?`
    },
    async execute({ record: { section: name, ...data } }, toolCtx) {
      // Create Record
      const section = getSection(workspace, name);
      const ctx = { ...toolCtx, ...(await workspace.open(toolCtx)) };
      const id = await section.create!.run(ctx, data);
      if (!id) return { section: name, status: 'Done, it appears in the app in a few seconds' };

      // Return Record
      return { section: name, id, record: section.toRow(await getRecord(section, ctx, id), ctx) };
    }
  });
}
