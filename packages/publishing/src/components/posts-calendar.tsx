import type { Route } from 'next';

import { FastLink } from '@fast-link/next';
import { addMonths, eachDayOfInterval, endOfMonth, endOfWeek, format, isSameDay, isSameMonth, isToday, startOfMonth, startOfWeek } from 'date-fns';
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';

import type { ClientPost } from '@workspace/backend/schema';
import { matchesWords } from '@workspace/backend/words';
import type { MonthCalendar } from '@workspace/layout/hooks/use-calendar';
import { PlatformIcon } from '@workspace/publishing/components/platform-icon';
import { getPostPlatforms } from '@workspace/publishing/utils/posts-data';
import { Button } from '@workspace/ui/components/button';
import { cn } from '@workspace/ui/lib/utils';

function CalendarPost({ post, path }: { post: ClientPost; path: string }) {
  return (
    <FastLink
      href={`${path}/${post._id}` as Route}
      className={cn('flex min-w-0 flex-col gap-0.5 rounded-md bg-muted px-2 py-1 text-xs hover:bg-accent', post.status === 'published' && 'text-muted-foreground', post.status === 'failed' && 'bg-destructive/10 text-destructive')}
    >
      <span className="truncate font-medium">{post.name || 'Untitled Post'}</span>
      <span className="flex items-center gap-1.5 tabular-nums">
        {format(new Date(post.date!), 'HH:mm')}
        {getPostPlatforms(post).map((platform) => (
          <PlatformIcon
            key={platform}
            platform={platform}
            className="size-3"
          />
        ))}
      </span>
    </FastLink>
  );
}

interface PostsCalendarProps {
  calendar: MonthCalendar<ClientPost>;
  search: string;
  status?: ClientPost['status'];
  path: string; // Page With All the Posts
}

export function PostsCalendar({ calendar: { month, onMonthChange, records }, search, status, path }: PostsCalendarProps) {
  const posts = records.filter((post) => post.status !== 'draft' && (!status || post.status === status) && matchesWords(post.words ?? '', search)); // Drafts Can Keep the Date They Had
  const days = eachDayOfInterval({ start: startOfWeek(month), end: endOfWeek(endOfMonth(month)) }).map((date) => ({ date, posts: posts.filter((post) => isSameDay(new Date(post.date!), date)) }));

  return (
    // Adapts to the Section Width, the Chatbot Can Be Open
    <section className="@container flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto">
      <div className="flex items-center gap-1">
        <h2 className="flex-1 truncate text-lg font-semibold">{format(month, 'MMMM yyyy')}</h2>
        <Button
          variant="ghost"
          onClick={() => onMonthChange(startOfMonth(new Date()))}
        >
          Today
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Previous Month"
          onClick={() => onMonthChange(addMonths(month, -1))}
        >
          <ChevronLeftIcon />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Next Month"
          onClick={() => onMonthChange(addMonths(month, 1))}
        >
          <ChevronRightIcon />
        </Button>
      </div>
      <div className="hidden shrink-0 grow auto-rows-[minmax(--spacing(28),1fr)] grid-cols-7 grid-rows-[auto] gap-px overflow-hidden rounded-md border bg-border @3xl:grid">
        {days.slice(0, 7).map(({ date }) => (
          <p
            key={date.getDay()}
            className="bg-background p-2 text-xs text-muted-foreground select-none"
          >
            {format(date, 'EEE')}
          </p>
        ))}
        {days.map(({ date, posts }) => (
          <div
            key={date.getTime()}
            className={cn('flex min-w-0 flex-col gap-1 bg-background p-1.5', !isSameMonth(date, month) && 'text-muted-foreground')}
          >
            <span className={cn('flex size-6 items-center justify-center rounded-full text-xs tabular-nums select-none', isToday(date) && 'bg-primary text-primary-foreground')}>{format(date, 'd')}</span>
            {posts.map((post) => (
              <CalendarPost
                key={post._id}
                post={post}
                path={path}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-4 @3xl:hidden">
        {posts.length === 0 && <p className="text-sm text-muted-foreground">There are no posts this month.</p>}
        {days
          .filter(({ posts }) => posts.length)
          .map(({ date, posts }) => (
            <div
              key={date.getTime()}
              className="flex flex-col gap-1"
            >
              <h3 className="text-sm font-medium">{format(date, 'EEEE, MMMM d')}</h3>
              {posts.map((post) => (
                <CalendarPost
                  key={post._id}
                  post={post}
                  path={path}
                />
              ))}
            </div>
          ))}
      </div>
    </section>
  );
}
