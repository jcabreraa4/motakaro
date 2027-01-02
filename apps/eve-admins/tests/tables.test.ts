import { describe, expect, test } from 'vitest';

import { recordsTable } from '@/agent/lib/tables';

describe('Telegram tables', () => {
  test('show only the columns with data', () => {
    const table = recordsTable([{ id: 'a', name: 'Review the ad', date: '2026-12-28 16:00 Mon' }, { id: 'b', email: 'laura@example.com' }, { id: 'c' }]);
    expect(table.split('\n')).toEqual(['| Name | Date |', '| --- | --- |', '| Review the ad | Dec 28, 16:00 |', '| laura@example.com |  |', '| Untitled |  |']);
  });

  test('keep the names from breaking the table', () => {
    const table = recordsTable([{ id: 'a', name: 'Ads | *June*\nFinal', status: 'scheduled' }]);
    expect(table.split('\n')).toEqual(['| Name | Status |', '| --- | --- |', '| Ads \\| \\*June\\* Final | Scheduled |']);
  });
});
