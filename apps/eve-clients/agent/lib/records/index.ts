import { accounts } from '@workspace/records/sections/accounts';
import { companies } from '@workspace/records/sections/companies';
import { people } from '@workspace/records/sections/people';
import { posts } from '@workspace/records/sections/posts';
import { readTimeZone } from '@workspace/records/utils/dates';
import type { Workspace } from '@workspace/records/workspace';

import { runConvex } from '@/agent/lib/convex';
import { getPermission } from '@/agent/lib/permission';
import { documents } from '@/agent/lib/records/documents';
import { meetings } from '@/agent/lib/records/meetings';
import { multimedia } from '@/agent/lib/records/multimedia';
import { notifications } from '@/agent/lib/records/notifications';
import { tasks } from '@/agent/lib/records/tasks';

// Sections of the App That the Agent Can Use
export const workspace: Workspace = {
  sections: { meetings, tasks, documents, multimedia, posts, accounts, people, companies, notifications },
  open: async (ctx) => ({ convex: await runConvex(ctx), timeZone: readTimeZone(ctx.session.auth.current?.attributes.timeZone), names: {} }),
  getPermission: async (ctx) => getPermission(await runConvex(ctx)),
  isShared: () => false // Everything Is Already Shared With Motakaro
};
