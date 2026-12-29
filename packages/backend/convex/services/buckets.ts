import { CopyObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { R2 } from '@convex-dev/r2';
import { ConvexError } from 'convex/values';

import { components } from '../_generated/api';
import type { Doc } from '../_generated/dataModel';
import { env } from '../env';

const urlWindow = 12 * 60 * 60;

function createBucket(bucket: string) {
  return new R2(components.r2, {
    accessKeyId: env.R2_ACCESS_KEY_ID!,
    secretAccessKey: env.R2_SECRET_ACCESS_KEY!,
    endpoint: env.R2_ENDPOINT!,
    bucket
  });
}

export const buckets = {
  public: createBucket(env.R2_PUBLIC_BUCKET!),
  private: createBucket(env.R2_PRIVATE_BUCKET!)
};

// Same Url per Window
export async function obtainFileUrl(file: Doc<'multimedia'>) {
  // Return Public Url
  if (file.bucket === 'public') return `https://${env.R2_PUBLIC_DOMAIN}/${file.key}`;

  // Return Private Url
  const signingDate = new Date(Math.floor(Date.now() / (urlWindow * 1000)) * urlWindow * 1000);
  const command = new GetObjectCommand({ Bucket: buckets.private.config.bucket, Key: file.key });
  return await getSignedUrl(buckets.private.client, command, { signingDate, expiresIn: urlWindow * 2 });
}

// Signed to Force Download
export async function obtainDownloadUrl(file: Doc<'multimedia'>) {
  const bucket = buckets[file.bucket];
  const name = encodeURIComponent(file.name || 'Untitled File').replace(/['()*]/g, (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`);
  const command = new GetObjectCommand({ Bucket: bucket.config.bucket, Key: file.key, ResponseContentDisposition: `attachment; filename*=UTF-8''${name}` });
  return await getSignedUrl(bucket.client, command, { expiresIn: 60 * 60 });
}

// Convex Can Not Parse XML
export async function copyObject(source: R2, target: R2, key: string) {
  const copySource = `${source.config.bucket}/${key}`;
  const command = new CopyObjectCommand({ Bucket: target.config.bucket, Key: key, CopySource: copySource });
  const url = await getSignedUrl(target.client, command, { unhoistableHeaders: new Set(['x-amz-copy-source']) });
  const response = await fetch(url, { method: 'PUT', headers: { 'x-amz-copy-source': copySource } });

  // Errors Can Return 200
  const body = await response.text();
  if (!response.ok || !body.includes('<CopyObjectResult')) throw new ConvexError('File not copied');
}
