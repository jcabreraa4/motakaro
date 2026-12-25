import { format } from 'date-fns';
import { GhostIcon, MoreHorizontalIcon, PenIcon, PlusIcon, StarIcon, StarOffIcon, TrashIcon, UserIcon, UsersIcon } from 'lucide-react';

import { AgentsAvatar } from '@workspace/agents/components/agents-avatar';
import { AgentsRemove } from '@workspace/agents/components/agents-remove';
import { AgentsRename } from '@workspace/agents/components/agents-rename';
import { type Member, findAuthor } from '@workspace/agents/utils/message-author';
import { Button } from '@workspace/ui/components/button';
import { EmptySection } from '@workspace/ui/components/custom/empty-section';
import { GenericLoader } from '@workspace/ui/components/custom/generic-loader';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@workspace/ui/components/dropdown-menu';
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemSeparator, ItemTitle } from '@workspace/ui/components/item';

export interface Thread {
  sessionId: string;
  name: string;
  updated: number;
  userId: string;
  starred?: boolean;
  shared?: boolean;
  owned: boolean;
}

interface ThreadActions {
  onOpen: (thread: Thread) => void;
  onRename: (thread: Thread, name: string) => Promise<unknown>;
  onStar: (thread: Thread) => void;
  onShare: (thread: Thread) => void;
  onRemove: (thread: Thread) => Promise<unknown>;
}

function ThreadsMenu({ thread, onRename, onStar, onShare, onRemove }: { thread: Thread } & Omit<ThreadActions, 'onOpen'>) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="size-8 cursor-pointer"
        >
          <MoreHorizontalIcon />
          <span className="sr-only">Open menu</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-fit"
      >
        <AgentsRename
          thread={thread}
          onRename={(name) => onRename(thread, name)}
        >
          <DropdownMenuItem
            className="cursor-pointer"
            onSelect={(e) => e.preventDefault()}
          >
            <PenIcon />
            Rename Thread
          </DropdownMenuItem>
        </AgentsRename>
        <DropdownMenuItem
          className="cursor-pointer"
          onSelect={(e) => {
            e.preventDefault();
            onStar(thread);
          }}
        >
          {thread.starred ? <StarOffIcon /> : <StarIcon />}
          {thread.starred ? 'Unmark as Favorite' : 'Mark as Favorite'}
        </DropdownMenuItem>
        <DropdownMenuItem
          className="cursor-pointer"
          onSelect={(e) => {
            e.preventDefault();
            onShare(thread);
          }}
        >
          {thread.shared ? <UserIcon /> : <UsersIcon />}
          {thread.shared ? 'Unshare Thread' : 'Share Thread'}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <AgentsRemove onRemove={() => onRemove(thread)}>
          <DropdownMenuItem
            className="cursor-pointer"
            onSelect={(e) => e.preventDefault()}
          >
            <TrashIcon />
            Delete Thread
          </DropdownMenuItem>
        </AgentsRemove>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

interface ThreadsItemProps extends ThreadActions {
  thread: Thread;
  members?: Member[] | null;
}

function ThreadsItem({ thread, members, onOpen, onRename, onStar, onShare, onRemove }: ThreadsItemProps) {
  return (
    <Item
      role="listitem"
      size="sm"
      variant="outline"
      className="relative flex-nowrap hover:bg-muted/50"
    >
      <ItemContent className="min-w-0">
        <ItemTitle className="w-full">
          {/* Covers the Whole Item */}
          <button
            type="button"
            className="w-full cursor-pointer truncate text-left after:absolute after:inset-0"
            onClick={() => onOpen(thread)}
          >
            {thread.name || 'Untitled Thread'}
          </button>
        </ItemTitle>
        <ItemDescription>{format(new Date(thread.updated), 'MMM dd, HH:mm')}</ItemDescription>
      </ItemContent>
      <ItemActions className="relative">
        {thread.starred && (
          <StarIcon
            aria-label="Starred"
            className="size-4 fill-yellow-500 text-yellow-500"
          />
        )}
        {thread.shared && (
          <UsersIcon
            aria-label="Shared"
            className="size-4 text-muted-foreground"
          />
        )}
        {thread.owned ? (
          <ThreadsMenu
            thread={thread}
            onRename={onRename}
            onStar={onStar}
            onShare={onShare}
            onRemove={onRemove}
          />
        ) : (
          members && (
            <div className="flex size-8 items-center justify-center">
              <AgentsAvatar author={findAuthor(thread.userId, members)} />
            </div>
          )
        )}
      </ItemActions>
    </Item>
  );
}

interface AgentsThreadsProps extends ThreadActions {
  threads?: Thread[];
  members?: Member[] | null;
  onCreate: () => void;
}

export function AgentsThreads({ threads, members, onCreate, ...actions }: AgentsThreadsProps) {
  const starredThreads = threads?.filter((thread) => thread.starred) ?? [];
  const nonStarredThreads = threads?.filter((thread) => !thread.starred) ?? [];

  return (
    <>
      <div className="px-3 md:px-4">
        <Button
          variant="outline"
          className="w-full"
          onClick={onCreate}
        >
          <PlusIcon />
          New Thread
        </Button>
      </div>
      {!threads ? (
        <GenericLoader />
      ) : threads.length === 0 ? (
        <EmptySection
          icon={GhostIcon}
          title="No Threads Available"
          description="There are currently no threads available."
        />
      ) : (
        <ItemGroup className="h-0 flex-1 gap-2 overflow-y-auto px-3 md:px-4">
          {starredThreads.map((thread) => (
            <ThreadsItem
              key={thread.sessionId}
              thread={thread}
              members={members}
              {...actions}
            />
          ))}
          {starredThreads.length > 0 && nonStarredThreads.length > 0 && <ItemSeparator className="my-1" />}
          {nonStarredThreads.map((thread) => (
            <ThreadsItem
              key={thread.sessionId}
              thread={thread}
              members={members}
              {...actions}
            />
          ))}
        </ItemGroup>
      )}
    </>
  );
}
