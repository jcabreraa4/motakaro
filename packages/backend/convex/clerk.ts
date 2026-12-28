import { createClerkClient } from '@clerk/backend';

import { env } from './env';

// Instance of the Clients, It Sends the Changes Back Through the Webhook
export const clerk = createClerkClient({ secretKey: env.CLERK_CLIENTS_SECRET_KEY });
