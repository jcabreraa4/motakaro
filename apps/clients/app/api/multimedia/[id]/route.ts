import { NextResponse } from 'next/server';

import { api } from '@workspace/backend/_generated/api';

import { runConvex } from '@/server/run-convex';

// Documents save this link, since the ones of private files expire
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  // Obtain File
  const { convex } = await runConvex();
  const file = await convex.query(api.multimedia.clientGet, { id });
  if (!file) return new Response('Not Found', { status: 404 });

  // Redirect to File
  return NextResponse.redirect(file.url);
}
