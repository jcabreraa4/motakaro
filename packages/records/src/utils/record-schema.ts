import { z } from 'zod';

import type { Workspace } from '@workspace/records/workspace';

export interface RecordInput {
  section: string;
  [field: string]: unknown;
}

// Fields per Section
export function recordSchema(workspace: Workspace, action: 'create' | 'update' | 'insert') {
  const [first, ...rest] = Object.entries(workspace.sections).flatMap(([name, section]) => {
    const input = section[action]?.input;
    return input ? z.strictObject({ section: z.literal(name), ...input.shape }) : [];
  });
  return z.discriminatedUnion('section', [first!, ...rest]) as unknown as z.ZodType<RecordInput>;
}
