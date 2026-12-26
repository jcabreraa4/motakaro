import { R2 } from '@convex-dev/r2';

import { components } from './_generated/api';
import { env } from './env';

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
