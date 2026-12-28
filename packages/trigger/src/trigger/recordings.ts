import { task } from '@trigger.dev/sdk';
import { randomUUID } from 'node:crypto';
import { openAsBlob } from 'node:fs';
import { rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

interface RecordingPayload {
  meetingId: string;
  key: string;
  sourceUrl: string;
  uploadUrl: string;
}

export interface SavedRecording {
  meetingId: string;
  key: string;
  type: string;
  size: number;
}

const type = 'video/mp4';

// Cal.com Removes Its Recordings After 30 Days. They Go Through the Disk, Since They Do Not Fit in Memory
export const saveRecording = task({
  id: 'save-recording',
  maxDuration: 1800,
  run: async ({ meetingId, key, sourceUrl, uploadUrl }: RecordingPayload): Promise<SavedRecording> => {
    const path = join(tmpdir(), randomUUID());
    try {
      // Download Recording
      const source = await fetch(sourceUrl);
      if (!source.ok || !source.body) throw new Error(`Recording not downloaded: ${source.status}`);
      await writeFile(path, source.body);

      // Upload Recording
      const file = await openAsBlob(path);
      const upload = await fetch(uploadUrl, { method: 'PUT', headers: { 'content-type': type }, body: file });
      if (!upload.ok) throw new Error(`Recording not uploaded: ${upload.status}`);

      // Return File
      return { meetingId, key, type, size: file.size };
    } finally {
      await rm(path, { force: true });
    }
  }
});
