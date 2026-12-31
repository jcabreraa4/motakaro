import { useState } from 'react';

import { useAction } from 'convex/react';
import { ConvexError } from 'convex/values';
import { format, isFuture } from 'date-fns';
import { CalendarClockIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Post } from '@workspace/backend/schema';
import { ActionDialog } from '@workspace/layout/components/action-dialog';
import { DateSelect } from '@workspace/ui/components/custom/date-select';
import { Input } from '@workspace/ui/components/input';
import { Label } from '@workspace/ui/components/label';

export function PostsSchedule({ post, children }: { post: Post; children: React.ReactNode }) {
  const publishPost = useAction(api.posts.publish);

  const [day, setDay] = useState('');
  const [time, setTime] = useState('');

  function handleOpen() {
    const previous = post.date && isFuture(post.date) ? post.date : undefined;
    setDay(previous ? format(previous, 'yyyy-MM-dd') : '');
    setTime(previous ? format(previous, 'HH:mm') : '09:00');
  }

  async function handleSchedule() {
    const date = new Date(`${day}T${time}`);
    if (!isFuture(date)) throw new ConvexError('Choose a future date.');
    await publishPost({ id: post._id, date: date.getTime() });
  }

  return (
    <ActionDialog
      title="Schedule Post"
      description="It will be published at this time, in your time zone."
      icon={CalendarClockIcon}
      disabled={!day || !time}
      success="Post scheduled successfully."
      onOpen={handleOpen}
      onAction={handleSchedule}
      trigger={children}
    >
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="day">Date</Label>
          <DateSelect
            id="day"
            value={day}
            onValueChange={setDay}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="time">Time</Label>
          <Input
            id="time"
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
          />
        </div>
      </div>
    </ActionDialog>
  );
}
