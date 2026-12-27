import { cronJobs } from 'convex/server';

import { internal } from './_generated/api';

const crons = cronJobs();

// Landing Conversations

crons.interval('clean conversations', { hours: 24 }, internal.conversations.internalClean, {});

// Agent Threads

crons.interval('clean threads', { hours: 24 }, internal.threads.internalClean, {});

// Default Export

export default crons;
