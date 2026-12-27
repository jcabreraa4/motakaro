import { defineTool } from 'eve/tools';
import { z } from 'zod';

import { recordSchema } from '@workspace/records/utils/record-schema';
import { type Workspace, getSection } from '@workspace/records/workspace';

export function createRecord(workspace: Workspace) {
  return defineTool({
    description: 'Create a record in the app. The user sees it in the chat, and approves it before when it reaches someone else, so do not ask for permission.',
    inputSchema: z.object({ record: recordSchema(workspace, 'create') }),
    label: {
      start: ({ record }) => `Creating ${getSection(workspace, record.section).name}`
    },
    approval: {
      request: ({ toolInput }) => {
        if (!toolInput) return 'user-approval';
        const { section, ...data } = toolInput.record;
        return getSection(workspace, section).create?.isSensitive || workspace.isShared(data) ? 'user-approval' : 'not-applicable';
      },
      prompt: ({ input }) => `Create this ${getSection(workspace, input.record.section).name}?`
    },
    async execute({ record: { section, ...data } }, toolCtx) {
      const ctx = { ...toolCtx, ...(await workspace.open(toolCtx)) };
      const id = await getSection(workspace, section).create!.run(ctx, data);
      return { section, id };
    }
  });
}
