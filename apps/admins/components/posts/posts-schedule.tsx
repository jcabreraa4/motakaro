import { useState } from 'react';

import { useAction } from 'convex/react';
import { format, isFuture } from 'date-fns';
import { CalendarClockIcon } from 'lucide-react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { Post } from '@workspace/backend/schema';
import { showConvexError } from '@workspace/sentry/utils/show-error';
import { Button } from '@workspace/ui/components/button';
import { DateSelect } from '@workspace/ui/components/custom/date-select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@workspace/ui/components/dialog';
import { Input } from '@workspace/ui/components/input';
import { Label } from '@workspace/ui/components/label';
import { Spinner } from '@workspace/ui/components/spinner';

export function PostsSchedule({ post, children }: { post: Post; children: React.ReactNode }) {
  const publishPost = useAction(api.posts.publish);

  const [open, setOpen] = useState(false);
  const [day, setDay] = useState('');
  const [time, setTime] = useState('');
  const [loading, setLoading] = useState(false);

  const date = day && time ? new Date(`${day}T${time}`) : undefined;

  function handleOpen(value: boolean) {
    setOpen(value);
    const previous = post.date && isFuture(post.date) ? post.date : undefined;
    setDay(previous ? format(previous, 'yyyy-MM-dd') : '');
    setTime(previous ? format(previous, 'HH:mm') : '09:00');
  }

  async function handleSchedule() {
    if (!date) return;
    if (!isFuture(date)) return void toast.error('Choose a future date.');
    setLoading(true);
    await publishPost({ id: post._id, date: date.getTime() })
      .then(() => {
        setOpen(false);
        toast.success('Post scheduled successfully.');
      })
      .catch(showConvexError);
    setLoading(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={handleOpen}
    >
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent onOpenAutoFocus={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle>Schedule Post</DialogTitle>
          <DialogDescription>It will be published at this time, in your time zone.</DialogDescription>
        </DialogHeader>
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
        <DialogFooter>
          <Button
            disabled={loading || !date}
            className="w-full"
            onClick={handleSchedule}
          >
            {loading ? <Spinner /> : <CalendarClockIcon />}
            Schedule Post
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
