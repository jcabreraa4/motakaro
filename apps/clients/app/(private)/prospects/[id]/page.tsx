import { preloadQuery } from 'convex/nextjs';

import { api } from '@workspace/backend/_generated/api';
import { PeoplePage } from '@workspace/crm/components/people-page';

import { runConvex } from '@/server/run-convex';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const { token } = await runConvex();
  const person = await preloadQuery(api.people.get, { id }, { token });

  return (
    <PeoplePage
      preloaded={person}
      path="/prospects"
    />
  );
}
