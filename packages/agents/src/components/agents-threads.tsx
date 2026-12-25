import { format } from 'date-fns';
import { GhostIcon, PlusIcon, UsersIcon } from 'lucide-react';

import { Button } from '@workspace/ui/components/button';
import { EmptySection } from '@workspace/ui/components/custom/empty-section';
import { GenericLoader } from '@workspace/ui/components/custom/generic-loader';
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemTitle } from '@workspace/ui/components/item';

export interface Thread {
  sessionId: string;
  name: string;
  updated: number;
  shared?: boolean;
  owned: boolean;
}

interface AgentsThreadsProps {
  threads?: Thread[];
  onOpen: (thread: Thread) => void;
  onCreate: () => void;
}

export function AgentsThreads({ threads, onOpen, onCreate }: AgentsThreadsProps) {
  return (
    <>
      <div className="px-5">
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
        <ItemGroup className="h-0 flex-1 gap-2 overflow-y-auto px-5">
          {threads.map((thread) => (
            <Item
              key={thread.sessionId}
              asChild
              size="sm"
              variant="outline"
              className="cursor-pointer text-left hover:bg-muted/50"
            >
              <button
                type="button"
                onClick={() => onOpen(thread)}
              >
                <ItemContent className="min-w-0">
                  <ItemTitle className="line-clamp-1">{thread.name || 'Untitled Thread'}</ItemTitle>
                  <ItemDescription>{format(new Date(thread.updated), 'MMM dd, HH:mm')}</ItemDescription>
                </ItemContent>
                {thread.shared && (
                  <ItemActions>
                    <UsersIcon
                      aria-label="Shared"
                      className="size-4 text-muted-foreground"
                    />
                  </ItemActions>
                )}
              </button>
            </Item>
          ))}
        </ItemGroup>
      )}
    </>
  );
}
