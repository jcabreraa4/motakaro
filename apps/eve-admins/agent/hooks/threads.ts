import { defineHook } from 'eve/hooks';

import { saveThread, trackThread } from '@workspace/records/utils/attachments';
import { isTelegram } from '@workspace/records/utils/medium';

import { runConvex } from '@/agent/lib/convex';
import { showFiles } from '@/agent/lib/multimedia';

export default defineHook({
  events: {
    async 'turn.started'(_, ctx) {
      const ids = await saveThread(ctx, runConvex).catch(() => ctx.end('Removed in the app'));
      await trackThread(ctx, runConvex, 'working');
      if (ids?.length && !isTelegram(ctx)) await showFiles(ids, ctx).catch(() => null);
    },
    'turn.paused': (_, ctx) => trackThread(ctx, runConvex, 'waiting'),
    'interaction.settled': (_, ctx) => trackThread(ctx, runConvex, 'working'),
    'turn.settled': (_, ctx) => trackThread(ctx, runConvex)
  }
});
