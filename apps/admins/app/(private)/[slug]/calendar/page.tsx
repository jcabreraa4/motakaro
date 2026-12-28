'use client';

import { useAuth } from '@clerk/nextjs';

import { api } from '@workspace/backend/_generated/api';
import { useCalendar } from '@workspace/layout/hooks/use-calendar';
import { PostsCalendar } from '@workspace/publishing/components/posts-calendar';

import { useLocation } from '@/hooks/use-location';
import { useOrganizations } from '@/hooks/use-organizations';

export default function Page() {
  const { isLoaded } = useAuth();
  const { base } = useLocation();
  const { organizationId } = useOrganizations();

  const calendar = useCalendar(api.posts.list, isLoaded ? { organizationId } : 'skip');

  return (
    <PostsCalendar
      calendar={calendar}
      path={`${base}/posts`}
    />
  );
}
