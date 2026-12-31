import { defineHook } from 'eve/hooks';

import { saveReply } from '@/agent/lib/drafts';

export default defineHook({
  events: {
    'content.completed'({ data }, ctx) {
      if (data.kind === 'text' && typeof data.value === 'string') saveReply(ctx, data.value);
    }
  }
});
