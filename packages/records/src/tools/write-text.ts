import { defineTool } from 'eve/tools';
import { z } from 'zod';

import { api } from '@workspace/backend/_generated/api';
import { withoutDashes } from '@workspace/records/utils/fields';
import { samePerson, withPermission } from '@workspace/records/utils/permission';
import { type Workspace, getRecord, getSection } from '@workspace/records/workspace';

const markdown = z.string().min(1).describe('Only the new blocks. Images go alone in a paragraph, like ![](/api/multimedia/ID), and videos like :::video {src="/api/multimedia/ID"} :::');
const from = z.string().describe('Id of the first block');
const to = z.string().optional().describe('Id of the last block, when there are several');

// Never Overwrite by Mistake
const change = z.discriminatedUnion('action', [z.strictObject({ action: z.literal('add'), markdown, before: z.string().optional().describe('Id of the block that goes after, or omit it to write at the end') }), z.strictObject({ action: z.literal('replace'), markdown, from, to }), z.strictObject({ action: z.literal('delete'), from, to })]);

const prompts = { add: 'Add this text?', replace: 'Replace this text?', delete: 'Delete this text?' };

export function writeText(workspace: Workspace, sections: string[]) {
  return defineTool({
    description: 'Change the text of a document, live for everyone who has it open. Use read_record before to know its blocks, and change only the ones that need it.',
    inputSchema: withoutDashes(
      z.object({
        section: z.enum(sections),
        id: z.string().describe('Id of the document'),
        change
      })
    ),
    label: {
      start: ({ section }) => `Writing ${getSection(workspace, section).name}`
    },
    approval: {
      request: withPermission(workspace, async ({ session, toolInput }) => {
        if (toolInput?.change.action !== 'add') return 'user-approval';
        const access = await workspace.open({ session });
        const record = await getRecord(getSection(workspace, toolInput.section), access, toolInput.id);
        return workspace.isShared(record) ? 'user-approval' : 'not-applicable';
      }),
      response: samePerson(workspace),
      prompt: ({ input }) => prompts[input.change.action]
    },
    async execute({ section, id, change }, ctx) {
      const { convex } = await workspace.open(ctx);
      const { action, ...text } = change;
      await convex.mutation(api.texts.write, { id, ...text, markdown: action === 'delete' ? '' : change.markdown });
      return { section, id };
    },
    toModelOutput: () => ({ type: 'text', value: 'Done. The ids of the changed blocks are new, so read it again before another change.' })
  });
}
