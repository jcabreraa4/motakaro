import { defineTool } from 'eve/tools';
import { z } from 'zod';

import { hasWords, toWords } from '@workspace/backend/utils/words';
import { localDay } from '@workspace/records/utils/fields';
import { type RecordsContext, type Workspace, getSection } from '@workspace/records/workspace';

const maxRows = 50;

export function listRecords(workspace: Workspace) {
  return defineTool({
    description: 'List the records of a section of the app to work with them. The user does not see them, use show_records for that.',
    inputSchema: z.object({
      section: z.enum(Object.keys(workspace.sections)),
      search: z.string().optional().describe('Words that appear in the record, such as a name or an email'),
      status: z.string().optional().describe('Only the ones with this status, like interested, scheduled or paid'),
      quiet: z.boolean().optional().describe('Only in people, the ones of Follow Up: interested or with a meeting, but without movement in two weeks'),
      from: localDay.optional(),
      to: localDay.optional().describe('Included, like 2026-12-31'),
      ...workspace.filters
    }),
    label: {
      start: ({ section }) => `Searching ${section}`
    },
    async execute({ section: name, search, status, from, to, ...filters }, toolCtx) {
      // Obtain Records
      const section = getSection(workspace, name);
      const ctx: RecordsContext = { ...toolCtx, ...(await workspace.open(toolCtx)) };
      const records = await section.list(ctx, { ...filters, search });

      // Filter Records
      const rows = records
        .map((record) => section.toRow(record, ctx))
        .filter((row) => !search || (section.hasSearch && !filters.quiet) || hasWords(toWords(Object.values(row).flat().join(' ')), search))
        .filter((row) => !status || row.status === status)
        .filter((row) => !from || (!!row.date && row.date >= from))
        .filter((row) => !to || (!!row.date && row.date.slice(0, 10) <= to));

      // Return Closest First
      const sorted = rows.sort((a, b) => (a.date ?? '').localeCompare(b.date ?? '') * (from ? 1 : -1));
      const advice = section.hasSearch ? 'Repeat it with a search' : workspace.filters ? 'Repeat it with an organization, or tell the user' : 'Tell the user';
      const cut = rows.length > maxRows ? `Only ${maxRows} of the ${rows.length} are here, so never count them yourself: repeat it with a status or other filters and use its total` : undefined;
      const warning = ctx.isCut ? `There are too many records and some were not read. ${advice}` : cut;
      return { total: rows.length, records: sorted.slice(0, maxRows), warning };
    }
  });
}
