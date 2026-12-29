import { useMutation } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Client } from '@workspace/backend/schema';
import { showError } from '@workspace/sentry/utils/show-error';
import { InlineField } from '@workspace/ui/components/custom/inline-field';

export function ClientsNote({ client }: { client: Client }) {
  const updateClient = useMutation(api.clients.update);

  function handleNote(note: string) {
    updateClient({ id: client._id, note }).catch(showError);
  }

  return (
    <InlineField
      isMultiline
      label="Note"
      value={client.note}
      placeholder="Who are they and what do they need?"
      onSave={handleNote}
      className="min-h-40 resize-none leading-relaxed @3xl:min-h-9 @3xl:flex-1 @3xl:basis-0"
    />
  );
}
