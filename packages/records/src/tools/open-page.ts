import { defineTool } from 'eve/tools';
import { z } from 'zod';

import { isTelegram } from '@workspace/records/utils/medium';
import { type RecordData, type RecordsContext, type Workspace, getRecord, getSection } from '@workspace/records/workspace';

interface Destination {
  page: string;
  organization?: string;
  record?: RecordData;
}

interface Pages {
  sections: Record<string, string | null>; // Section of Each Page
  origin?: string; // For Links in Telegram
  input?: z.ZodRawShape; // Only in Admins
  getBase?(ctx: Pick<RecordsContext, 'convex'>, destination: Destination): Promise<string>;
}

export function openPage(workspace: Workspace, { sections, origin, input, getBase }: Pages) {
  return defineTool({
    description: 'Take the user to a page of the app, or to a record with its id. Use it only when they ask to go or to open it there, and show_records when they want to see it in the chat.',
    inputSchema: z.object({
      page: z.enum(Object.keys(sections)),
      id: z.string().optional().describe('Only to open one record of the page'),
      ...input
    }),
    label: {
      start: ({ page }) => `Opening ${page}`
    },
    async execute({ page, id, ...rest }, ctx) {
      const access = await workspace.open(ctx);

      // Check Record
      const section = sections[page];
      if (id && !section) throw new Error('These records have no page of their own, omit the id');
      const record = id && section ? await getRecord(getSection(workspace, section), access, id) : undefined;

      // Move Who Asked
      const base = await getBase?.(access, { page, record, ...rest });
      const path = [base ?? '', page, ...(id ? [id] : [])].join('/');
      if (isTelegram(ctx)) return `Write them only this link: ${origin}${path}`;
      ctx.emitData('page', { path, userId: String(ctx.session.auth.current?.attributes.userId) });
      return `The user is already in ${path}. Finish with one short sentence.`;
    }
  });
}
