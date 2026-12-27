import { defineTool } from 'eve/tools';
import { z } from 'zod';

import { localDay } from '@workspace/records/utils/fields';
import { type Row, type Workspace, getSection } from '@workspace/records/workspace';

const maxRows = 50;

function normalize(text: string) {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Accents
    .toLowerCase();
}

// Every Word Has to Appear in Some Field
function isMatch(row: Row, search: string) {
  const text = normalize(Object.values(row).flat().join(' '));
  return normalize(search)
    .split(/\s+/)
    .every((word) => text.includes(word));
}

export function listRecords(workspace: Workspace) {
  return defineTool({
    description: 'List the records of a section of the app to work with them. The user does not see them, use show_records for that.',
    inputSchema: z.object({
      section: z.enum(Object.keys(workspace.sections)),
      search: z.string().optional().describe('Words that appear in the record, such as a name or an email'),
      from: localDay.optional(),
      to: localDay.optional().describe('Included, like 2026-12-31'),
      ...workspace.filters
    }),
    label: {
      start: ({ section }) => `Searching ${section}`
    },
    async execute({ section: name, search, from, to, ...filters }, toolCtx) {
      // Obtain Records
      const section = getSection(workspace, name);
      const ctx = { ...toolCtx, ...(await workspace.open(toolCtx)) };
      const records = await section.list(ctx, filters);

      // Filter Records
      const rows = records
        .map((record) => section.toRow(record, ctx))
        .filter((row) => !search || isMatch(row, search))
        .filter((row) => !from || (!!row.date && row.date >= from))
        .filter((row) => !to || (!!row.date && row.date.slice(0, 10) <= to));

      // Return Records, the Closest Ones First
      const sorted = rows.sort((a, b) => (a.date ?? '').localeCompare(b.date ?? '') * (from ? 1 : -1));
      return { total: rows.length, records: sorted.slice(0, maxRows) };
    }
  });
}
