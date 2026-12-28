import { useQuery } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';

export function MultimediaName({ id }: { id: string }) {
  const file = useQuery(api.multimedia.get, { id });

  return file?.name;
}
