'use client';

import { useAuth } from '@clerk/nextjs';
import { MessagesSquareIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { ListSection } from '@workspace/layout/components/list-section';
import { usePages } from '@workspace/layout/hooks/use-pages';
import { useParams } from '@workspace/layout/hooks/use-params';

import { ConversationsTable } from '@/components/conversations/conversations-table';

export default function Page() {
  const { isLoaded } = useAuth();

  const [searchFilter, setSearchFilter] = useParams('search');

  const { records: conversations, pages } = usePages(api.conversations.browse, isLoaded ? { search: searchFilter.trim() } : 'skip');

  return (
    <ListSection
      icon={MessagesSquareIcon}
      title="Conversations"
      records={conversations}
      search={searchFilter}
      onSearch={setSearchFilter}
    >
      {(conversations) => (
        <ConversationsTable
          conversations={conversations}
          pages={pages}
        />
      )}
    </ListSection>
  );
}
