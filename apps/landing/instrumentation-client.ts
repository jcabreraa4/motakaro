import * as Sentry from '@sentry/nextjs';

import { sentryOptions } from '@workspace/sentry/options';

import { env } from '@/env';

Sentry.init({ ...sentryOptions, dsn: env.NEXT_PUBLIC_SENTRY_DSN });

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
