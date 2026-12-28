import { preloadQuery } from 'convex/nextjs';

import { api } from '@workspace/backend/_generated/api';

import { PostsPage } from '@/components/posts/posts-page';
import { runConvex } from '@/server/run-convex';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const { token } = await runConvex();
  const post = await preloadQuery(api.posts.clientGet, { id }, { token });

  return <PostsPage preloaded={post} />;
}
