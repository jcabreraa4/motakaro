import { cronJobs } from 'convex/server';

import { internal } from './_generated/api';

const crons = cronJobs();

// Landing Conversations

crons.interval('clean conversations', { hours: 24 }, internal.conversations.internalClean, {});

// Multimedia Migration, Remove After the First Deploy

crons.interval('migrate multimedia', { hours: 24 }, internal.attachments.internalMigrate, {});

// Default Export

export default crons;
