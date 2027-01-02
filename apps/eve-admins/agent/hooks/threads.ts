import { defineHook } from 'eve/hooks';

import { saveThread } from '@workspace/records/utils/attachments';
import { isTelegram } from '@workspace/records/utils/medium';

import { runConvex } from '@/agent/lib/convex';
import { showFiles } from '@/agent/lib/multimedia';

// The App Saves the Ones without Files
export default defineHook({
  events: {
    async 'turn.started'(_, ctx) {
      const ids = await saveThread(ctx, runConvex).catch(() => ctx.end('Removed in the app'));
      if (ids?.length && !isTelegram(ctx)) await showFiles(ids, ctx).catch(() => null);
    }
  }
});
