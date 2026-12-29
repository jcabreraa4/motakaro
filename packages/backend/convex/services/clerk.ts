import { createClerkClient } from '@clerk/backend';

import { env } from '../env';

// Clients Instance
export const clerk = createClerkClient({ secretKey: env.CLERK_CLIENTS_SECRET_KEY });
