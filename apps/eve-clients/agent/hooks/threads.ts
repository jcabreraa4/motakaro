import { defineHook } from 'eve/hooks';

import { saveThread, trackThread } from '@workspace/records/utils/attachments';

import { runConvex } from '@/agent/lib/convex';

export default defineHook({
  events: {
    async 'turn.started'(_, ctx) {
      await saveThread(ctx, runConvex).catch(() => ctx.end('Removed in the app'));
      await trackThread(ctx, runConvex, 'working');
    },
    'turn.paused': (_, ctx) => trackThread(ctx, runConvex, 'waiting'),
    'interaction.settled': (_, ctx) => trackThread(ctx, runConvex, 'working'),
    'turn.settled': (_, ctx) => trackThread(ctx, runConvex)
  }
});
