import { Trigger, vRun } from '@trigger.dev/convex';
import { v } from 'convex/values';

import type { SavedRecording, saveRecording } from '@workspace/trigger';

import { components, internal } from './_generated/api';
import type { Id } from './_generated/dataModel';
import type { QueryCtx } from './_generated/server';
import { attachFile } from './attachments';
import { buckets } from './buckets';
import { internalMutation } from './functions';
import { obtainFileUrl } from './multimedia';
import { select } from './pages';
import { verifyMeeting, verifyRecord } from './records';

// Videos Are Too Large for Convex, so Trigger Copies Them
const trigger: Trigger = new Trigger(components.trigger, { onComplete: internal.recordings.internalCreate });

// A Meeting Has Several When It Is Stopped and Recorded Again
export async function listRecordings(ctx: QueryCtx, meetingId: Id<'meetings'>) {
  const attachments = await select(ctx, 'attachments', { target: meetingId }).collect();
  const files = await Promise.all(attachments.map(({ multimediaId }) => ctx.db.get(multimediaId)));
  return await Promise.all(files.filter((file) => file !== null).map(obtainFileUrl));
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
    const { _id, transcript = '' } = await verifyMeeting(ctx, args.calcomId);
    if (transcript.includes(args.transcript)) return; // Sent Twice

    // Update Meeting
    await ctx.db.patch(_id, { transcript: `${transcript}\n\n${args.transcript}`.trim(), updated: Date.now() });
  }
});
