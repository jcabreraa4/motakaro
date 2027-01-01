import { useState } from 'react';

import { ExternalLinkIcon, GlobeIcon, HeartIcon, MessageCircleIcon, MessageSquareTextIcon, Repeat2Icon, SendIcon, ShareIcon, ThumbsUpIcon, UserIcon } from 'lucide-react';

import type { Account, PostData } from '@workspace/backend/schema';
import { MultimediaPreview } from '@workspace/multimedia/components/multimedia-preview';
import { AccountsAvatar } from '@workspace/publishing/components/accounts-avatar';
import { PlatformIcon } from '@workspace/publishing/components/platform-icon';
import { getPostText } from '@workspace/publishing/utils/posts-data';
import { Button } from '@workspace/ui/components/button';
import { TitledSection } from '@workspace/ui/components/custom/titled-section';
import { cn } from '@workspace/ui/lib/utils';

type PreviewPost = Pick<PostData, 'content' | 'twitterContent' | 'twitterThread' | 'accounts' | 'files' | 'results'>; // Errors Only in Admins

const foldedLength = 210; // Approximate in LinkedIn

const linkedinActions = [
  { label: 'Like', icon: ThumbsUpIcon },
  { label: 'Comment', icon: MessageSquareTextIcon },
  { label: 'Repost', icon: Repeat2Icon },
  { label: 'Send', icon: SendIcon }
];

const twitterActions = [MessageCircleIcon, Repeat2Icon, HeartIcon, ShareIcon];

function PreviewFiles({ files, className }: { files: PreviewPost['files']; className?: string }) {
  if (!files.length) return null;

  return (
    <div className={cn('grid gap-0.5 overflow-hidden', files.length > 1 && 'grid-cols-2', className)}>
      {files.map((file) => (
        <a
          key={file._id}
          href={file.url}
          target="_blank"
          rel="noreferrer"
          className={cn(files.length % 2 === 1 && 'first:col-span-full')}
        >
          <MultimediaPreview
            src={file.url}
            type={file.type}
            className="rounded-none border-0"
          />
        </a>
      ))}
    </div>
  );
}

interface PreviewProps {
  text: string;
  files: PreviewPost['files'];
  thread: string[]; // Only in X
  account?: Account;
}

function LinkedinPreview({ text, files, account }: PreviewProps) {
  const [isOpen, setIsOpen] = useState(false);

  // Lines Also Fold
  const folded = text.split('\n').slice(0, 3).join('\n').slice(0, foldedLength);
  const isFolded = !isOpen && folded.length < text.length;

  return (
    <>
      <div className="flex items-center gap-2 px-4 pt-3">
        {account ? (
          <AccountsAvatar
            account={account}
            className="size-12"
          />
        ) : (
          <UserIcon className="size-12 rounded-full bg-muted p-3 text-muted-foreground" />
        )}
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{account?.name ?? 'No Account'}</p>
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            Now · <GlobeIcon className="size-3" />
          </p>
        </div>
      </div>
      <p className={cn('px-4 py-3 text-sm leading-5 wrap-break-word whitespace-pre-wrap', !text && 'text-muted-foreground')}>
        {isFolded ? `${folded.trimEnd()} …` : text || 'There is no text.'}
        {isFolded && (
          <button
            type="button"
            className="cursor-pointer text-muted-foreground hover:underline"
            onClick={() => setIsOpen(true)}
          >
            more
          </button>
        )}
      </p>
      <PreviewFiles files={files} />
      <div className="mx-4 flex justify-between border-t py-1 text-muted-foreground">
        {linkedinActions.map(({ label, icon: Icon }) => (
          <span
            key={label}
            className="flex flex-1 items-center justify-center gap-1.5 py-2 text-xs font-medium"
          >
            <Icon className="size-4" />
            <span className="hidden @sm/preview:inline">{label}</span>
          </span>
        ))}
      </div>
    </>
  );
}

function TwitterPreview({ text, files, thread, account }: PreviewProps) {
  const texts = [text, ...thread.filter((text) => text.trim())]; // Empty Ones Are Not Published

  return (
    <div className="px-4 py-3">
      {texts.map((text, index) => (
        <div
          key={index}
          className="flex gap-3"
        >
          <div className="flex shrink-0 flex-col items-center gap-1">
            {account && (
              <AccountsAvatar
                account={account}
                className="size-10"
              />
            )}
            {index < texts.length - 1 && <div className="mb-1 w-0.5 flex-1 rounded-full bg-border" />}
          </div>
          <div className={cn('flex min-w-0 flex-1 flex-col gap-3', index < texts.length - 1 && 'pb-5')}>
            <div>
              <p className="flex gap-1 text-sm">
                <span className="truncate font-bold">{account?.name}</span>
                <span className="shrink-0 text-muted-foreground">@{account?.username.replace(/^@/, '')} · now</span>
              </p>
              <p className={cn('text-sm leading-5 wrap-break-word whitespace-pre-wrap', !text && 'text-muted-foreground')}>{text || 'There is no text.'}</p>
            </div>
            {index === 0 && (
              <PreviewFiles
                files={files}
                className="rounded-2xl border"
              />
            )}
            <div className="flex max-w-sm justify-between text-muted-foreground">
              {twitterActions.map((Icon, index) => (
                <Icon
                  key={index}
                  className="size-4"
                />
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

const previews: Record<Account['platform'], React.ComponentType<PreviewProps>> = { linkedin: LinkedinPreview, twitter: TwitterPreview };

// Preview of One Account
function PostsCard({ post, account }: { post: PreviewPost; account?: Account }) {
  const Preview = previews[account?.platform ?? 'linkedin'];
  const result = post.results.find(({ accountId }) => accountId === account?._id);

  return (
    <div className="flex w-full max-w-150 flex-col gap-2">
      {result && !result.published && <p className="text-sm wrap-break-word text-destructive">{result.error ?? 'It was not published.'}</p>}
      <article className="@container/preview relative overflow-hidden rounded-lg border bg-background">
        <Preview
          text={getPostText(post, account?.platform).trim()}
          files={post.files}
          thread={post.twitterThread ?? []}
          account={account}
        />
        {account && (
          <PlatformIcon
            platform={account.platform}
            className="absolute top-4 right-4 text-muted-foreground"
          />
        )}
      </article>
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
