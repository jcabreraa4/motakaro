import { defineTool } from 'eve/tools';
import { always } from 'eve/tools/approval';
import { z } from 'zod';

import { withoutDashes } from '@workspace/records/utils/fields';
import { samePerson, withPermission } from '@workspace/records/utils/permission';
import { toPlural } from '@workspace/records/utils/plural';
import { recordSchema } from '@workspace/records/utils/record-schema';
import { type Workspace, getSection } from '@workspace/records/workspace';

// Two or More at Once
export function importRecords(workspace: Workspace) {
  const count = ({ section, items }: { section: string; items?: unknown }) => toPlural(getSection(workspace, section).name, (items as unknown[]).length);

  return defineTool({
    description: 'Create several records of the CRM at once, such as the ones of a list, a page or a file. The ones that already exist are not repeated. The user approves the list before, so do not ask for permission.',
    inputSchema: withoutDashes(z.object({ record: recordSchema(workspace, 'insert') })),
    label: {
      start: ({ record }) => `Creating ${count(record)}`
    },
    approval: {
      request: withPermission(workspace, always()),
      response: samePerson(workspace),
      prompt: ({ input }) => `Create ${count(input.record)}?`
    },
    async execute({ record: { section: name, ...data } }, toolCtx) {
      const section = getSection(workspace, name);
      const created = await section.insert!.run({ ...toolCtx, ...(await workspace.open(toolCtx)) }, data);
      return { section: name, created, repeated: (data.items as unknown[]).length - created };
    }
  });
}
