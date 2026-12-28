import { httpRouter } from 'convex/server';

import { calcomSync } from './http/calcom';
import { clerkAdmins, clerkClients } from './http/clerk';
import { fullenrichSync } from './http/fullenrich';
import { zernioSync } from './http/zernio';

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
