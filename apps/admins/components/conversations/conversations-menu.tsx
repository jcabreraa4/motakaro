import { useMutation } from 'convex/react';
import { TrashIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Conversation } from '@workspace/backend/schema';
import { ActionsStar } from '@workspace/layout/components/actions-star';
import { ActionsItem } from '@workspace/ui/components/custom/actions-item';
import { ActionsMenu } from '@workspace/ui/components/custom/actions-menu';
import { ActionsOpen } from '@workspace/ui/components/custom/actions-open';
import { DropdownMenuSeparator } from '@workspace/ui/components/dropdown-menu';

import { ConversationsRemove } from '@/components/conversations/conversations-remove';

export function ConversationsMenu({ conversation }: { conversation: Conversation }) {
  const updateConversation = useMutation(api.conversations.update);

  return (
    <ActionsMenu>
      <ActionsStar
        noun="Conversation"
        isStarred={conversation.starred}
        onUpdate={(starred) => updateConversation({ id: conversation._id, starred })}
      />
      <ActionsOpen path={`/motakaro/chatbot/${conversation._id}`} />
      <DropdownMenuSeparator />
      <ConversationsRemove id={conversation._id}>
        <ActionsItem
          icon={TrashIcon}
          label="Delete Conversation"
          isKeptOpen
        />
      </ConversationsRemove>
    </ActionsMenu>
  );
}
