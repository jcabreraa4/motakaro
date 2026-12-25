import { headers } from 'next/headers';

import { api } from '@workspace/backend/_generated/api';

import { runConvex } from '@/server/run-convex';

// Vercel Locates Visitors by Their IP, Which Is Never Stored
export async function saveLocation() {
  // Obtain Location
  const headersList = await headers();
  const city = headersList.get('x-vercel-ip-city');
  const country = headersList.get('x-vercel-ip-country');
  const latitude = headersList.get('x-vercel-ip-latitude');
  const longitude = headersList.get('x-vercel-ip-longitude');
  if (!city || !country || !latitude || !longitude) return;

  // Save Location
  const { convex } = await runConvex();
  await convex.mutation(api.clients.clientLocate, {
    location: { city: decodeURIComponent(city), country, latitude: Number(latitude), longitude: Number(longitude) }
  });
}
