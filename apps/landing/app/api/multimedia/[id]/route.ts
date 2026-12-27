import { NextResponse } from 'next/server';

import { api } from '@workspace/backend/_generated/api';

import { runConvex } from '@/server/run-convex';

// Images of the Published Resources
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  // Obtain Url
  const { convex } = await runConvex();
  const url = await convex.query(api.resources.open, { id });
  if (!url) return new Response('Not Found', { status: 404 });

  // Redirect to File
  return NextResponse.redirect(url);
}
