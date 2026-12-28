import { format } from 'date-fns';

import type { ClientPost } from '@workspace/backend/schema';
import { PostsStatus } from '@workspace/publishing/components/posts-status';
import { getPostDate } from '@workspace/publishing/utils/posts-data';
import { DetailRow } from '@workspace/ui/components/custom/detail-row';

interface PostsDetailsProps {
  post: ClientPost;
  children?: React.ReactNode;
}

export function PostsDetails({ post, children }: PostsDetailsProps) {
  return (
    <section className="flex flex-col gap-0.5">
      <DetailRow label="Status">
        <div className="px-2">
          <PostsStatus status={post.status} />
        </div>
      </DetailRow>
      <DetailRow label="Date">
        <p className="px-2">{getPostDate(post) ?? 'Not Scheduled'}</p>
      </DetailRow>
      <DetailRow label="Created">
        <p className="px-2">{format(new Date(post._creationTime), 'MMM dd, yyyy')}</p>
      </DetailRow>
      {children}
    </section>
  );
}
