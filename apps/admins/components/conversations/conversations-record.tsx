import { useQuery } from 'convex/react';
import { format } from 'date-fns';
import { MessagesSquareIcon } from 'lucide-react';

import { AgentsLoader, AgentsRecord } from '@workspace/agents/components/agents-record';
import { api } from '@workspace/backend/_generated/api';

import { ConversationsMenu } from '@/components/conversations/conversations-menu';
import { useOpenRecord } from '@/hooks/use-open-record';

export function ConversationsRecord({ id }: { id: string }) {
  const conversation = useQuery(api.conversations.get, { id });
  const openRecord = useOpenRecord();

  return (
    <AgentsLoader record={conversation}>
      {(conversation) => (
        <AgentsRecord
          icon={MessagesSquareIcon}
          title={conversation.name}
          description={format(new Date(conversation.updated), 'MMM dd, HH:mm')}
          isStarred={conversation.starred}
          actions={<ConversationsMenu conversation={conversation} />}
          onOpen={() => openRecord('chatbot', conversation)}
        />
      )}
    </AgentsLoader>
  );
}
