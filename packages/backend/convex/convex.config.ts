import actionRetrier from '@convex-dev/action-retrier/convex.config.js';
import crons from '@convex-dev/crons/convex.config.js';
import prosemirrorSync from '@convex-dev/prosemirror-sync/convex.config';
import r2 from '@convex-dev/r2/convex.config';
import rateLimiter from '@convex-dev/rate-limiter/convex.config.js';
import resend from '@convex-dev/resend/convex.config.js';
import firecrawl from '@firecrawl/firecrawl-convex/convex.config';
import trigger from '@trigger.dev/convex/convex.config.js';
import { defineApp } from 'convex/server';
import { v } from 'convex/values';

const app = defineApp({ env: { FIRECRAWL_API_KEY: v.string() } });

app.use(actionRetrier);
app.use(crons);
app.use(firecrawl, { env: { FIRECRAWL_API_KEY: app.env.FIRECRAWL_API_KEY } });
app.use(prosemirrorSync);
app.use(r2);
app.use(rateLimiter);
app.use(resend);
app.use(trigger);

export default app;
