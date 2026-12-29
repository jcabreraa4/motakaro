import { ExternalLinkIcon, UserIcon } from 'lucide-react';

import type { Account, PostData } from '@workspace/backend/schema';
import { MultimediaPreview } from '@workspace/multimedia/components/multimedia-preview';
import { AccountsAvatar } from '@workspace/publishing/components/accounts-avatar';
import { getPostText } from '@workspace/publishing/utils/posts-data';
import { Button } from '@workspace/ui/components/button';
import { TitledSection } from '@workspace/ui/components/custom/titled-section';
import { cn } from '@workspace/ui/lib/utils';

type PreviewPost = Pick<PostData, 'content' | 'twitterContent' | 'accounts' | 'files' | 'results'>; // Errors Only in Admins

// Preview of One Account
function PostsCard({ post, account }: { post: PreviewPost; account?: Account }) {
  const text = getPostText(post, account?.platform);
  const result = post.results.find(({ accountId }) => accountId === account?._id);

  return (
    <article className="flex w-full max-w-xl flex-col gap-4 rounded-md border p-4">
      <div className="flex items-center gap-3">
        {account ? <AccountsAvatar account={account} /> : <UserIcon className="text-muted-foreground" />}
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{account?.name ?? 'No Account'}</p>
          {account?.username && <p className="truncate text-sm text-muted-foreground">{account.username}</p>}
        </div>
        {result?.url && (
          <Button
            asChild
            size="sm"
            variant="outline"
          >
            <a
              href={result.url}
              target="_blank"
              rel="noreferrer"
            >
              <ExternalLinkIcon />
              Open Post
            </a>
          </Button>
        )}
      </div>
      {result && !result.published && <p className="text-sm wrap-break-word text-destructive">{result.error ?? 'It was not published.'}</p>}
      <p className={cn('text-sm leading-relaxed wrap-break-word whitespace-pre-wrap', !text && 'text-muted-foreground')}>{text || 'There is no text.'}</p>
      {post.files.length !== 0 && (
        <div className={cn('grid gap-1', post.files.length > 1 && 'grid-cols-2')}>
          {post.files.map((file) => (
            <a
              key={file._id}
              href={file.url}
              target="_blank"
              rel="noreferrer"
            >
              <MultimediaPreview
                src={file.url}
                type={file.type}
              />
            </a>
          ))}
        </div>
      )}
    </article>
  );
}

export function PostsPreview({ post }: { post: PreviewPost }) {
  return (
    <TitledSection title="Preview">
      {post.accounts.length === 0 && <PostsCard post={post} />}
      {post.accounts.map((account) => (
        <PostsCard
          key={account._id}
          post={post}
          account={account}
        />
      ))}
    </TitledSection>
  );
}
