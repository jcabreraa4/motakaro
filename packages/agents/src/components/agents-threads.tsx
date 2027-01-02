import { Fragment } from 'react';

import { format, isToday, isYesterday } from 'date-fns';
import { BellIcon, GhostIcon, PenIcon, PlusIcon, StarIcon, StarOffIcon, TrashIcon, UserIcon, UsersIcon } from 'lucide-react';

import { AgentsAvatar } from '@workspace/agents/components/agents-avatar';
import { AgentsRemove } from '@workspace/agents/components/agents-remove';
import { AgentsRename } from '@workspace/agents/components/agents-rename';
import { type Member, findAuthor } from '@workspace/agents/utils/message-author';
import { Button } from '@workspace/ui/components/button';
import { ActionsItem } from '@workspace/ui/components/custom/actions-item';
import { ActionsMenu } from '@workspace/ui/components/custom/actions-menu';
import { EmptySection } from '@workspace/ui/components/custom/empty-section';
import { GenericLoader } from '@workspace/ui/components/custom/generic-loader';
import { DropdownMenuSeparator } from '@workspace/ui/components/dropdown-menu';
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemSeparator, ItemTitle } from '@workspace/ui/components/item';
import { Marker, MarkerContent } from '@workspace/ui/components/marker';
import { Spinner } from '@workspace/ui/components/spinner';

export interface Thread {
  sessionId: string;
  name: string;
  updated: number;
  userId: string;
  starred?: boolean;
  shared?: boolean;
  status?: 'working' | 'waiting';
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
    <ActionsMenu>
      <AgentsRename
        thread={thread}
        onRename={(name) => onRename(thread, name)}
      >
        <ActionsItem
          icon={PenIcon}
          label="Rename Thread"
          isKeptOpen
        />
      </AgentsRename>
      <ActionsItem
        icon={thread.starred ? StarOffIcon : StarIcon}
        label={thread.starred ? 'Unmark as Favorite' : 'Mark as Favorite'}
        isKeptOpen
        onClick={() => onStar(thread)}
      />
      <ActionsItem
        icon={thread.shared ? UserIcon : UsersIcon}
        label={thread.shared ? 'Unshare Thread' : 'Share Thread'}
        isKeptOpen
        onClick={() => onShare(thread)}
      />
      <DropdownMenuSeparator />
      <AgentsRemove onRemove={() => onRemove(thread)}>
        <ActionsItem
          icon={TrashIcon}
          label="Delete Thread"
          isKeptOpen
        />
      </AgentsRemove>
    </ActionsMenu>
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
        {thread.status === 'waiting' && (
          <BellIcon
            aria-label="Waiting"
            className="size-4 text-motakaro"
          />
        )}
        {thread.status === 'working' && (
          <Spinner
            aria-label="Working"
            className="text-motakaro"
          />
        )}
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

function getDay({ updated }: Thread) {
  if (isToday(updated)) return 'Today';
  return isYesterday(updated) ? 'Yesterday' : format(updated, 'MMM dd');
}

interface AgentsThreadsProps extends ThreadActions {
  threads?: Thread[];
  members?: Member[] | null;
  onCreate: () => void;
}

export function AgentsThreads({ threads, members, onCreate, ...actions }: AgentsThreadsProps) {
  const active = threads?.filter((thread) => thread.status) ?? [];
  const starred = threads?.filter((thread) => !thread.status && thread.starred) ?? [];
  const others = threads?.filter((thread) => !thread.status && !thread.starred) ?? [];

  const renderThread = (thread: Thread) => (
    <ThreadsItem
      key={thread.sessionId}
      thread={thread}
      members={members}
      {...actions}
    />
  );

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
          {active.map(renderThread)}
          {active.length > 0 && starred.length > 0 && <ItemSeparator className="my-1" />}
          {starred.map(renderThread)}
          {others.map((thread, index) => (
            <Fragment key={thread.sessionId}>
              {(index === 0 || getDay(others[index - 1]!) !== getDay(thread)) && (
                <Marker
                  variant="separator"
                  className="py-1 text-xs"
                >
                  <MarkerContent>{getDay(thread)}</MarkerContent>
                </Marker>
              )}
              {renderThread(thread)}
            </Fragment>
          ))}
        </ItemGroup>
      )}
    </>
  );
}
