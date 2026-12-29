import { Trigger, vRun } from '@trigger.dev/convex';
import { v } from 'convex/values';

import type { SavedRecording, saveRecording } from '@workspace/trigger';

import { components, internal } from './_generated/api';
import type { Id } from './_generated/dataModel';
import type { QueryCtx } from './_generated/server';
import { attachFile } from './attachments';
import { internalMutation } from './functions';
import { buckets, obtainFileUrl } from './services/buckets';
import { verifyMeeting, verifyRecord } from './utils/records';

// Too Large for Convex
const trigger: Trigger = new Trigger(components.trigger, { onComplete: internal.recordings.internalCreate });

// Several per Meeting
export async function listRecordings(ctx: QueryCtx, meetingId: Id<'meetings'>) {
  const attachments = await ctx.db
    .query('attachments')
    .withIndex('by_target', (q) => q.eq('target', meetingId))
    .collect();
  const files = await Promise.all(attachments.map(({ multimediaId }) => ctx.db.get(multimediaId)));
  return await Promise.all(files.filter((file) => file !== null).map(obtainFileUrl));
}

async function listTranscripts(ctx: QueryCtx, meetingId: Id<'meetings'>) {
  return await ctx.db
    .query('transcripts')
    .withIndex('by_meetingId', (q) => q.eq('meetingId', meetingId))
    .collect();
}

// Too Long for the Lists
export async function obtainTranscript(ctx: QueryCtx, meetingId: Id<'meetings'>) {
  const transcripts = await listTranscripts(ctx, meetingId);
  return transcripts.map(({ content }) => content).join('\n\n');
}

// Internal Mutations

export const internalSave = internalMutation({
  args: {
    calcomId: v.string(),
    url: v.string()
  },
  handler: async (ctx, args) => {
    // Obtain Meeting
    const meeting = await verifyMeeting(ctx, args.calcomId);

    // Save Recording
    const { key, url: uploadUrl } = await buckets.private.generateUploadUrl();
    await trigger.trigger<typeof saveRecording>(ctx, 'save-recording', { meetingId: meeting._id, key, sourceUrl: args.url, uploadUrl }, { idempotencyKey: args.url });
  }
});

export const internalCreate = internalMutation({
  args: {
    run: vRun
  },
  handler: async (ctx, { run }) => {
    // Failed Ones Stay in Trigger
    if (run.status !== 'COMPLETED') return;

    // Obtain Meeting
    const { meetingId, ...file } = run.output as SavedRecording;
    const meeting = await verifyRecord(ctx, 'meetings', meetingId);

    // Create File
    const id = await ctx.db.insert('multimedia', {
      ...file,
      name: meeting.name,
      note: '',
      bucket: 'private',
      starred: false,
      updated: Date.now(),
      clientVisible: false,
      clientStarred: false,
      organizationId: meeting.organizationId
    });
    await attachFile(ctx, id, meeting._id);
  }
});

export const internalTranscribe = internalMutation({
  args: {
    calcomId: v.string(),
    transcript: v.string()
  },
  handler: async (ctx, args) => {
    // Obtain Meeting
    const meeting = await verifyMeeting(ctx, args.calcomId);

    // Check Transcripts
    const transcripts = await listTranscripts(ctx, meeting._id);
    if (transcripts.some(({ content }) => content === args.transcript)) return; // Sent Twice

    // Create Transcript
    await ctx.db.insert('transcripts', { meetingId: meeting._id, content: args.transcript, updated: Date.now() });
  }
});
