import { z } from 'zod';

import type { Id, TableNames } from '@workspace/backend/_generated/dataModel';
import { datePattern, dayPattern } from '@workspace/records/utils/dates';

// Ids Are Checked by Convex
export function recordId<T extends TableNames>(table: T) {
  return z
    .string()
    .regex(/^[a-z0-9]{20,}$/)
    .describe(`Id from ${table}`) as unknown as z.ZodType<Id<T>>;
}

export const localDate = z.string().regex(datePattern).describe('Local time of the user, like 2026-12-31 16:30');
export const localDay = z.string().regex(dayPattern).describe('Like 2026-12-31');
