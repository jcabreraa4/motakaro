import type { ConvexHttpClient } from 'convex/browser';
import type { ToolContext } from 'eve/tools';

import { api } from '@workspace/backend/_generated/api';

const maxSize = 20 * 1024 * 1024; // Limit of the Agent

const types: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  webp: 'image/webp',
  mp4: 'video/mp4',
  webm: 'video/webm',
  mov: 'video/quicktime',
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
  m4a: 'audio/mp4',
  ogg: 'audio/ogg',
  pdf: 'application/pdf',
  csv: 'text/csv',
  txt: 'text/plain',
  md: 'text/markdown'
};

function getFileType(name: string) {
  return types[name.split('.').pop()!.toLowerCase()] ?? 'application/octet-stream';
}

export async function downloadFile(url: string) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`File not downloaded with ${response.status}`);
  return new Uint8Array(await response.arrayBuffer());
}

// Attached to the Thread
export async function readAttachment(path: string, { getSandbox }: Pick<ToolContext, 'getSandbox'>) {
  const sandbox = await getSandbox();
  const data = await sandbox.readBinaryFile({ path });
  if (!data) throw new Error('File not found');

  const name = path.split('/').pop()!;
  return { name, type: getFileType(name), data };
}

// Return File Key
export async function uploadFile(convex: ConvexHttpClient, file: { type: string; data: Uint8Array }) {
  const { key, url } = await convex.mutation(api.multimedia.sharedPrivateUpload, {});
  const response = await fetch(url, { method: 'PUT', headers: { 'content-type': file.type }, body: Buffer.from(file.data) });
  if (!response.ok) throw new Error(`Upload failed with ${response.status}`);
  await convex.mutation(api.multimedia.sharedPrivateSync, { key });
  return key;
}

// Copy to the Sandbox
export async function openFile({ getSandbox }: Pick<ToolContext, 'getSandbox'>, file: { _id: string; name: string; type: string; size: number; url: string }) {
  if (file.size > maxSize || file.type.startsWith('video/')) return { path: null, reason: 'Videos and files over 20 MB can not be opened' };

  const sandbox = await getSandbox();
  const path = sandbox.resolvePath(`library/${file._id}/${file.name.replace(/[^\w.-]+/g, '-')}`);
  await sandbox.writeBinaryFile({ path, content: await downloadFile(file.url) });
  return { path };
}
