import { format } from 'date-fns';
import { StarIcon } from 'lucide-react';

import { MeetingsStatus } from '@workspace/meetings/components/meetings-status';
import { isNext } from '@workspace/meetings/utils/is-next';
import type { MeetingData } from '@workspace/meetings/utils/meeting-data';
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from '@workspace/ui/components/item';
import { cn } from '@workspace/ui/lib/utils';

interface MeetingsGroupProps<T extends MeetingData> {
  title: string;
  meetings: T[];
  onOpen: (meeting: T) => void;
  renderMenu: (meeting: T) => React.ReactNode;
}

export function MeetingsGroup<T extends MeetingData>({ title, meetings, onOpen, renderMenu }: MeetingsGroupProps<T>) {
  if (meetings.length === 0) return null;

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-sm font-medium text-muted-foreground select-none">{title}</h2>
      <ItemGroup className="gap-2">
        {meetings.map((meeting) => (
          <Item
            key={meeting._id}
            role="listitem"
            variant="outline"
            size="sm"
            className={cn('flex-nowrap hover:bg-muted/50', !isNext(meeting) && 'opacity-70')}
          >
            <button
              type="button"
              onClick={() => onOpen(meeting)}
              className="flex min-w-0 flex-1 cursor-pointer items-center gap-3.5 text-left"
            >
              <ItemMedia className="relative size-12 flex-col gap-0 rounded-md bg-muted">
                <span className="text-xs text-muted-foreground uppercase">{format(new Date(meeting.start), 'MMM')}</span>
                <span className="text-base leading-tight font-semibold">{format(new Date(meeting.start), 'd')}</span>
                {meeting.starred && <StarIcon className="absolute -right-1.5 -bottom-1.5 size-4.5 fill-yellow-500 text-background" />}
              </ItemMedia>
              <ItemContent className="min-w-0">
                <ItemTitle>{meeting.name || 'Untitled Meeting'}</ItemTitle>
                <ItemDescription className="line-clamp-1">
                  {format(new Date(meeting.start), 'EEE, HH:mm')} - {format(new Date(meeting.end), 'HH:mm')}
                  <span className="hidden sm:inline"> · {meeting.attendees.join(', ')}</span>
                </ItemDescription>
              </ItemContent>
            </button>
            <ItemActions>
              <div className="hidden sm:block">
                <MeetingsStatus status={meeting.status} />
              </div>
              {renderMenu(meeting)}
            </ItemActions>
          </Item>
        ))}
      </ItemGroup>
    </section>
  );
}
