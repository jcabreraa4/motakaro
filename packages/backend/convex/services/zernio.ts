import Zernio, { type V2 } from '@zernio/node';

import { env } from '../env';

export type ZernioPost = V2.CreatePostData['body'];

// Publishes in Social Accounts
export const zernio = new Zernio({ apiKey: env.ZERNIO_API_KEY }).v2;
