import { cronJobs } from 'convex/server';

import { internal } from './_generated/api';

const crons = cronJobs();

// Landing Conversations

crons.interval('clean conversations', { hours: 24 }, internal.conversations.internalClean, {});

// Default Export

export default crons;
