import { useState } from 'react';

import { useAction } from 'convex/react';
import { SendIcon } from 'lucide-react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { Post } from '@workspace/backend/schema';
import { showConvexError } from '@workspace/sentry/utils/show-error';
import { Button } from '@workspace/ui/components/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@workspace/ui/components/dialog';
import { Spinner } from '@workspace/ui/components/spinner';

export function PostsPublish({ post, children }: { post: Post; children: React.ReactNode }) {
  const publishPost = useAction(api.posts.publish);

  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handlePublish() {
    setLoading(true);
    await publishPost({ id: post._id })
      .then(() => {
        setOpen(false);
        toast.success('Publishing post.');
      })
      .catch(showConvexError);
    setLoading(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
    >
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Publish Post</DialogTitle>
          <DialogDescription>It will be public in its networks now.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            disabled={loading}
            className="w-full"
            onClick={handlePublish}
          >
            {loading ? <Spinner /> : <SendIcon />}
            Publish Post
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
