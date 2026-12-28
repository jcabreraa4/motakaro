import { format } from 'date-fns';

import type { Account, ClientPost, Post } from '@workspace/backend/schema';
import type { Option } from '@workspace/ui/lib/find-option';

export const postsStatuses: Option<Post['status']>[] = [
  { value: 'draft', label: 'Draft' },
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'publishing', label: 'Publishing' },
  { value: 'published', label: 'Published' },
  { value: 'failed', label: 'Failed' }
];

// Shorter Text for X
export function getPostText(post: Pick<Post, 'content' | 'twitterContent'>, platform?: Account['platform']) {
  return (platform === 'twitter' && post.twitterContent) || post.content;
}

export function getPostPlatforms(post: Pick<ClientPost, 'accounts'>) {
  return [...new Set(post.accounts.map(({ platform }) => platform))];
}

// Drafts Can Have Dates
export function getPostDate(post: Pick<ClientPost, 'status' | 'date'>) {
  return post.date && post.status !== 'draft' ? format(new Date(post.date), 'MMM dd, yyyy, HH:mm') : undefined;
}
