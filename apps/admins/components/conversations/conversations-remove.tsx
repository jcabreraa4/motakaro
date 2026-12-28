import { useMutation } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';
import { RemoveDialog } from '@workspace/layout/components/remove-dialog';

interface ConversationsRemoveProps {
  id: Id<'conversations'>;
  onSuccess?: () => void;
  children: React.ReactNode;
}

export function ConversationsRemove({ id, onSuccess, children }: ConversationsRemoveProps) {
  const removeConversation = useMutation(api.conversations.remove);

  return (
    <RemoveDialog
      noun="Conversation"
      onRemove={() => removeConversation({ id })}
      onSuccess={onSuccess}
    >
      {children}
    </RemoveDialog>
  );
}
