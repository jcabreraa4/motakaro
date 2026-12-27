import { NextResponse } from 'next/server';

import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';

import { runConvex } from '@/server/run-convex';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  // Redirect to Download
  const { convex } = await runConvex();
  const url = await convex.mutation(api.multimedia.download, { id: id as Id<'multimedia'> });
  return NextResponse.redirect(url);
}
