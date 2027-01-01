import { CalendarClockIcon, CalendarXIcon, SendIcon } from 'lucide-react';

import type { Post } from '@workspace/backend/schema';
import { Button } from '@workspace/ui/components/button';

import { PostsCancel } from '@/components/posts/posts-cancel';
import { PostsPublish } from '@/components/posts/posts-publish';
import { PostsSchedule } from '@/components/posts/posts-schedule';

export function PostsActions({ post }: { post: Post }) {
  const isScheduled = post.status === 'scheduled';

  return (
    <section className="grid grid-cols-2 gap-2">
      <PostsPublish post={post}>
        <Button className="col-span-2">
          <SendIcon />
          Publish Now
        </Button>
      </PostsPublish>
      <PostsSchedule post={post}>
        <Button
          variant="outline"
          className={isScheduled ? undefined : 'col-span-2'}
        >
          <CalendarClockIcon />
          {isScheduled ? 'Reschedule' : 'Schedule'}
        </Button>
      </PostsSchedule>
      {isScheduled && (
        <PostsCancel post={post}>
          <Button variant="outline">
            <CalendarXIcon />
            Cancel
          </Button>
        </PostsCancel>
      )}
    </section>
  );
}
