import { readTimeZone } from '@workspace/records/utils/dates';
import type { Workspace } from '@workspace/records/workspace';

import { runConvex } from '@/agent/lib/convex';
import { documents } from '@/agent/lib/records/documents';
import { meetings } from '@/agent/lib/records/meetings';
import { multimedia } from '@/agent/lib/records/multimedia';
import { notifications } from '@/agent/lib/records/notifications';
import { tasks } from '@/agent/lib/records/tasks';

// Sections of the App That the Agent Can Use
export const workspace: Workspace = {
  sections: { meetings, tasks, documents, multimedia, notifications },
  open: async (ctx) => ({ convex: await runConvex(ctx), timeZone: readTimeZone(ctx.session.auth.current?.attributes.timeZone), names: {} }),
  isShared: () => false // Everything Is Already Shared With Motakaro
};
