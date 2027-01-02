import { defineHook } from 'eve/hooks';

import { saveThread } from '@workspace/records/utils/attachments';

import { runConvex } from '@/agent/lib/convex';

// The App Saves the Ones without Files
export default defineHook({
  events: {
    async 'turn.started'(_, ctx) {
      await saveThread(ctx, runConvex).catch(() => ctx.end('Removed in the app'));
    }
  }
});
