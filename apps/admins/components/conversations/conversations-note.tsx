import { useMutation } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Conversation } from '@workspace/backend/schema';
import { showError } from '@workspace/sentry/utils/show-error';
import { InlineField } from '@workspace/ui/components/custom/inline-field';

export function ConversationsNote({ conversation }: { conversation: Conversation }) {
  const updateConversation = useMutation(api.conversations.update);

  function handleNote(note: string) {
    updateConversation({ id: conversation._id, note }).catch(showError);
  }

  return (
    <InlineField
      isMultiline
      label="Note"
      value={conversation.note}
      placeholder="Who are they and what do they need?"
      onSave={handleNote}
      className="min-h-40 resize-none leading-relaxed"
    />
  );
}
