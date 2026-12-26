import { preloadQuery } from 'convex/nextjs';

import { api } from '@workspace/backend/_generated/api';

import { ConversationsPage } from '@/components/conversations/conversations-page';
import { runConvex } from '@/server/run-convex';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const { token } = await runConvex();
  const conversation = await preloadQuery(api.conversations.get, { id }, { token });

  return <ConversationsPage preloaded={conversation} />;
}
