'use client';

import { type Preloaded, useMutation } from 'convex/react';
import { format } from 'date-fns';
import { MessagesSquareIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { RecordNote } from '@workspace/layout/components/record-note';
import { RecordPage } from '@workspace/layout/components/record-page';
import { RecordSection } from '@workspace/layout/components/record-section';
import { DetailRow } from '@workspace/ui/components/custom/detail-row';

import { ConversationsHistory } from '@/components/conversations/conversations-history';

interface ConversationsPageProps {
  preloaded: Preloaded<typeof api.conversations.get>;
}

export function ConversationsPage({ preloaded }: ConversationsPageProps) {
  const updateConversation = useMutation(api.conversations.update);

  return (
    <RecordPage
      preloaded={preloaded}
      icon={MessagesSquareIcon}
      noun="Conversation"
      title="Conversations"
      path="/motakaro/chatbot"
      getName={(conversation) => conversation.name}
    >
      {(conversation) => (
        <RecordSection
          title={conversation.name}
          details={
            <>
              <DetailRow label="Name">
                <p className="truncate px-2">{conversation.name}</p>
              </DetailRow>
              <DetailRow label="Messages">
                <p className="px-2">{conversation.messages}</p>
              </DetailRow>
              <DetailRow label="Expires">
                <p className="px-2">{conversation.expires ? format(new Date(conversation.expires), 'MMM dd, yyyy') : 'Never'}</p>
              </DetailRow>
              <DetailRow label="Created">
                <p className="px-2">{format(new Date(conversation._creationTime), 'MMM dd, yyyy')}</p>
              </DetailRow>
            </>
          }
          note={
            <RecordNote
              value={conversation.note}
              onSave={(note) => updateConversation({ id: conversation._id, note })}
            />
          }
        >
          <ConversationsHistory messages={conversation.history} />
        </RecordSection>
      )}
    </RecordPage>
  );
}
