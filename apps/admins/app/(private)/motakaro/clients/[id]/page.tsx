import { preloadQuery } from 'convex/nextjs';

import { api } from '@workspace/backend/_generated/api';

import { ClientsPage } from '@/components/clients/clients-page';
import { runConvex } from '@/server/run-convex';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const { token } = await runConvex();
  const client = await preloadQuery(api.clients.get, { id }, { token });

  return <ClientsPage preloaded={client} />;
}
