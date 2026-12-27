import { useMutation } from 'convex/react';
import { ExternalLinkIcon, StarIcon, StarOffIcon, TrashIcon } from 'lucide-react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { Conversation } from '@workspace/backend/schema';
import { showError } from '@workspace/sentry/utils/show-error';
import { ActionsMenu } from '@workspace/ui/components/custom/actions-menu';
import { DropdownMenuItem, DropdownMenuSeparator } from '@workspace/ui/components/dropdown-menu';

import { ConversationsRemove } from '@/components/conversations/conversations-remove';

export function ConversationsMenu({ conversation }: { conversation: Conversation }) {
  const updateConversation = useMutation(api.conversations.update);

  function openExternally() {
    window.open(`/motakaro/chatbot/${conversation._id}`, '_blank');
  }

  function handleUpdate() {
    updateConversation({ id: conversation._id, starred: !conversation.starred })
      .then(() => toast.success(conversation.starred ? 'Conversation unstarred successfully.' : 'Conversation starred successfully.'))
      .catch(showError);
  }

  return (
    <ActionsMenu>
      <DropdownMenuItem
        className="cursor-pointer"
        onSelect={(e) => {
          e.preventDefault();
          handleUpdate();
        }}
      >
        {conversation.starred ? <StarOffIcon /> : <StarIcon />}
        {conversation.starred ? 'Unmark as Favorite' : 'Mark as Favorite'}
      </DropdownMenuItem>
      <DropdownMenuItem
        onClick={openExternally}
        className="cursor-pointer"
      >
        <ExternalLinkIcon />
        Open in a new Tab
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <ConversationsRemove id={conversation._id}>
        <DropdownMenuItem
          variant="destructive"
          className="cursor-pointer"
          onSelect={(e) => e.preventDefault()}
        >
          <TrashIcon />
          Delete Conversation
        </DropdownMenuItem>
      </ConversationsRemove>
    </ActionsMenu>
  );
}
