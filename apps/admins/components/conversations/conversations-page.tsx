'use client';

import type { Preloaded } from 'convex/react';
import { format } from 'date-fns';
import { MessagesSquareIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { RecordPage } from '@workspace/layout/components/record-page';
import { RecordSection } from '@workspace/layout/components/record-section';
import { DetailRow } from '@workspace/ui/components/custom/detail-row';
import { Separator } from '@workspace/ui/components/separator';

import { ConversationsHistory } from '@/components/conversations/conversations-history';
import { ConversationsNote } from '@/components/conversations/conversations-note';

interface ConversationsPageProps {
  preloaded: Preloaded<typeof api.conversations.get>;
}

export function ConversationsPage({ preloaded }: ConversationsPageProps) {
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
          aside={
            <>
              <h1 className="line-clamp-3 text-xl font-semibold wrap-break-word">{conversation.name}</h1>
              <section className="flex flex-col gap-0.5">
                <DetailRow label="Created">
                  <p className="px-2">{format(new Date(conversation._creationTime), 'MMM dd, yyyy')}</p>
                </DetailRow>
                <DetailRow label="Messages">
                  <p className="px-2">{conversation.messages}</p>
                </DetailRow>
                <DetailRow label="Expires">
                  <p className="px-2">{conversation.expires ? format(new Date(conversation.expires), 'MMM dd, yyyy') : 'Never'}</p>
                </DetailRow>
              </section>
              <Separator />
              <ConversationsNote conversation={conversation} />
            </>
          }
        >
          <ConversationsHistory messages={conversation.history} />
        </RecordSection>
      )}
    </RecordPage>
  );
}
