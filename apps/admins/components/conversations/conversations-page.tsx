'use client';

import { useEffect } from 'react';

import { useAuth } from '@clerk/nextjs';
import { FastLink } from '@fast-link/next';
import { Preloaded, usePreloadedQuery } from 'convex/react';
import { format } from 'date-fns';
import { MessagesSquareIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { InsetSection } from '@workspace/layout/components/inset-section';
import { RecordSection } from '@workspace/layout/components/record-section';
import { useHeader } from '@workspace/layout/hooks/use-header';
import { Button } from '@workspace/ui/components/button';
import { DetailRow } from '@workspace/ui/components/custom/detail-row';
import { EmptySection } from '@workspace/ui/components/custom/empty-section';
import { GenericLoader } from '@workspace/ui/components/custom/generic-loader';
import { Separator } from '@workspace/ui/components/separator';

import { ConversationsHistory } from '@/components/conversations/conversations-history';
import { ConversationsNote } from '@/components/conversations/conversations-note';

interface ConversationsPageProps {
  preloaded: Preloaded<typeof api.conversations.get>;
}

export function ConversationsPage({ preloaded }: ConversationsPageProps) {
  const { isLoaded } = useAuth();
  if (!isLoaded) return <GenericLoader />;
  return <ConversationsLoaded preloaded={preloaded} />;
}

function ConversationsLoaded({ preloaded }: ConversationsPageProps) {
  const { setBreadcrumbs } = useHeader();

  const conversation = usePreloadedQuery(preloaded);

  useEffect(() => {
    if (conversation) setBreadcrumbs([{ text: conversation.name }]);
    else setBreadcrumbs([{ text: '404 Not Found' }]);
    return () => setBreadcrumbs([]);
  }, [conversation, setBreadcrumbs]);

  if (!conversation) {
    return (
      <InsetSection>
        <EmptySection
          icon={MessagesSquareIcon}
          title="404 Not Found"
          description="The conversation record could not be found."
        >
          <FastLink href="/motakaro/chatbot">
            <Button>
              <MessagesSquareIcon />
              Check Conversations
            </Button>
          </FastLink>
        </EmptySection>
      </InsetSection>
    );
  }

  return (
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
  );
}
