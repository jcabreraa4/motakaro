'use client';

import { useAuth } from '@clerk/nextjs';
import { useQuery } from 'convex/react';
import { MessagesSquareIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { InsetSection } from '@workspace/layout/components/inset-section';
import { EmptySection } from '@workspace/ui/components/custom/empty-section';
import { GenericLoader } from '@workspace/ui/components/custom/generic-loader';
import { SearchInput } from '@workspace/ui/components/custom/search-input';

import { ConversationsTable } from '@/components/conversations/conversations-table';
import { useParams } from '@/hooks/use-params';

export default function Page() {
  const { isLoaded } = useAuth();

  const [searchFilter, setSearchFilter] = useParams('search');

  const conversations = useQuery(api.conversations.list, isLoaded ? {} : 'skip');

  const filtered = conversations?.filter((conversation) => {
    const matchesName = conversation.name.toLowerCase().includes(searchFilter.toLowerCase());
    const matchesNote = conversation.note.toLowerCase().includes(searchFilter.toLowerCase());
    const matchesId = conversation._id.toLowerCase().includes(searchFilter.toLowerCase());
    return matchesName || matchesNote || matchesId;
  });

  return (
    <InsetSection className="flex flex-col gap-3 md:gap-4">
      <section className="flex flex-col gap-3 lg:flex-row lg:gap-4">
        <SearchInput
          disabled={!conversations || conversations.length === 0}
          value={searchFilter}
          onValueChange={setSearchFilter}
        />
      </section>
      {!conversations ? (
        <GenericLoader />
      ) : conversations.length === 0 ? (
        <EmptySection
          icon={MessagesSquareIcon}
          title="No Conversations Available"
          description="There are currently no conversations available."
        />
      ) : filtered?.length === 0 ? (
        <EmptySection
          icon={MessagesSquareIcon}
          title="No Conversations Found"
          description="No conversations match your search criteria."
        />
      ) : (
        <ConversationsTable conversations={filtered || []} />
      )}
    </InsetSection>
  );
}
