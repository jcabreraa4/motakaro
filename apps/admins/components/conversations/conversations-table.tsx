import { useRouter } from 'next/navigation';

import { MessagesSquareIcon } from 'lucide-react';

import type { Conversation } from '@workspace/backend/schema';
import { DataTable, type TablePages } from '@workspace/ui/components/custom/data-table';
import { createColumns } from '@workspace/ui/lib/table-columns';

import { ConversationsMenu } from '@/components/conversations/conversations-menu';

const columns = createColumns<Conversation>(({ accessor, name, created, updated, actions }) => [
  name({
    isStarred: (conversation) => conversation.starred,
    getName: (conversation) => conversation.name,
    renderIcon: () => <MessagesSquareIcon />
  }),
  accessor('messages', {
    header: 'Messages',
    meta: { className: 'hidden @2xl:table-cell' },
    cell: ({ getValue }) => <span className="text-muted-foreground">{getValue()}</span>
  }),
  created(),
  updated(),
  actions((conversation) => <ConversationsMenu conversation={conversation} />)
]);

export function ConversationsTable({ conversations, pages }: { conversations: Conversation[]; pages: TablePages }) {
  const { push } = useRouter();

  return (
    <DataTable
      columns={columns}
      records={conversations}
      pages={pages}
      onOpen={({ _id }) => push(`/motakaro/chatbot/${_id}`)}
    />
  );
}
