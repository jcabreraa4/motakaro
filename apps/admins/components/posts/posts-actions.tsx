import { useMutation } from 'convex/react';
import { CalendarClockIcon, CalendarXIcon, SendIcon } from 'lucide-react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { Post } from '@workspace/backend/schema';
import { showConvexError } from '@workspace/sentry/utils/show-error';
import { Button } from '@workspace/ui/components/button';

import { PostsPublish } from '@/components/posts/posts-publish';
import { PostsSchedule } from '@/components/posts/posts-schedule';

export function PostsActions({ post }: { post: Post }) {
  const cancelPost = useMutation(api.posts.cancel);

  const isScheduled = post.status === 'scheduled';

  function handleCancel() {
    cancelPost({ id: post._id })
      .then(() => toast.success('Post cancelled successfully.'))
      .catch(showConvexError);
  }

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
        <Button
          variant="outline"
          onClick={handleCancel}
        >
          <CalendarXIcon />
          Cancel
        </Button>
      )}
    </section>
  );
}
