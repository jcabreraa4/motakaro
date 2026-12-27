import { useRouter } from 'next/navigation';

import { format } from 'date-fns';
import { MessagesSquareIcon, StarIcon } from 'lucide-react';

import type { Conversation } from '@workspace/backend/schema';
import { CornerIcon } from '@workspace/ui/components/custom/corner-icon';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@workspace/ui/components/table';

import { ConversationsMenu } from '@/components/conversations/conversations-menu';

function ConversationsRow({ conversation }: { conversation: Conversation }) {
  const router = useRouter();

  function openInternally() {
    router.push(`/motakaro/chatbot/${conversation._id}`);
  }

  return (
    <TableRow className="h-14 cursor-pointer">
      <TableCell
        onClick={openInternally}
        className="w-12.5 px-4"
      >
        <div className="relative w-fit">
          <MessagesSquareIcon />
          {conversation.starred && (
            <CornerIcon
              icon={StarIcon}
              label="Starred"
            />
          )}
        </div>
      </TableCell>
      <TableCell
        onClick={openInternally}
        className="font-medium"
      >
        <div className="w-35 max-w-120 truncate md:w-fit">{conversation.name}</div>
      </TableCell>
      <TableCell
        onClick={openInternally}
        className="text-muted-foreground"
      >
        {conversation.messages}
      </TableCell>
      <TableCell
        onClick={openInternally}
        className="hidden text-muted-foreground lg:table-cell"
      >
        {format(new Date(conversation._creationTime), 'MMM dd, yyyy')}
      </TableCell>
      <TableCell
        onClick={openInternally}
        className="hidden text-muted-foreground md:table-cell"
      >
        {format(new Date(conversation.updated), 'MMM dd, yyyy')}
      </TableCell>
      <TableCell className="text-right">
        <ConversationsMenu conversation={conversation} />
      </TableCell>
    </TableRow>
  );
}

export function ConversationsTable({ conversations }: { conversations: Conversation[] }) {
  const starredConversations = conversations.filter((conversation) => conversation.starred);
  const nonStarredConversations = conversations.filter((conversation) => !conversation.starred);

  return (
    <section className="h-0 flex-1 overflow-y-auto">
      <Table>
        <TableHeader>
          <TableRow className="border-none hover:bg-transparent">
            <TableHead>Name</TableHead>
            <TableHead>&nbsp;</TableHead>
            <TableHead>Messages</TableHead>
            <TableHead className="hidden lg:table-cell">Created</TableHead>
            <TableHead className="hidden md:table-cell">Updated</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {[...starredConversations, ...nonStarredConversations].map((conversation) => (
            <ConversationsRow
              key={conversation._id}
              conversation={conversation}
            />
          ))}
        </TableBody>
      </Table>
    </section>
  );
}
