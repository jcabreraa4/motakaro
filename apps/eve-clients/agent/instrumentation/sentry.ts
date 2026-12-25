import * as Sentry from '@sentry/node-core/light';
import { defineInstrumentation } from 'eve/instrumentation';

import { env } from '@/env';

export default defineInstrumentation({
  // Error Details Count as Outputs, Conversations Are Never Sent
  tracePolicy: () => ({ emit: true, recordInputs: false, recordOutputs: true }),
  setup: () => {
    Sentry.init({ dsn: env.SENTRY_DSN, sendDefaultPii: false });
  },
  events: {
    'turn.settled': ({ outcome, error, errorCode, sessionId }) => {
      if (outcome !== 'failed') return;
      Sentry.captureException(error ?? new Error('Turn failed'), { tags: { errorCode, sessionId } });
    }
  },
  flush: async () => {
    await Sentry.flush(2000);
  }
});
