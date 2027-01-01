import { renderMediaOnVercel } from '@remotion/vercel';
import { Sandbox } from '@vercel/sandbox';

import type { VideoProps } from '@workspace/videos/utils/video-script';
import { compositionId } from '@workspace/videos/utils/video-timeline';

// Each Place Has Its Own
export const sandboxName = process.env.NODE_ENV === 'production' ? 'videos' : 'videos-development';

// Copy of the Prepared One
export async function renderVideo(inputProps: VideoProps) {
  const sandbox = await Sandbox.fork({ sourceSandbox: sandboxName, persistent: false });

  try {
    const { sandboxFilePath } = await renderMediaOnVercel({ sandbox, compositionId, inputProps, crf: 18, colorSpace: 'bt709', licenseKey: 'free-license' });
    const file = await sandbox.readFileToBuffer({ path: sandboxFilePath });
    if (!file) throw new Error('Video not found in the sandbox');
    return new Uint8Array(file);
  } finally {
    await sandbox.stop();
  }
}
