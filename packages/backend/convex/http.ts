import { httpRouter } from 'convex/server';

import { calcomSync } from './endpoints/calcom';
import { clerkAdmins, clerkClients } from './endpoints/clerk';
import { fullenrichSync } from './endpoints/fullenrich';
import { zernioSync } from './endpoints/zernio';

const http = httpRouter();

// Clerk Endpoints

http.route({
  path: '/clerk-admins',
  method: 'POST',
  handler: clerkAdmins
});

http.route({
  path: '/clerk-clients',
  method: 'POST',
  handler: clerkClients
});

// Calcom Endpoints

http.route({
  path: '/calcom-sync',
  method: 'POST',
  handler: calcomSync
});

// Zernio Endpoints

http.route({
  path: '/zernio-sync',
  method: 'POST',
  handler: zernioSync
});

// FullEnrich Endpoints

http.route({
  path: '/fullenrich-sync',
  method: 'POST',
  handler: fullenrichSync
});

// Default Export

export default http;
