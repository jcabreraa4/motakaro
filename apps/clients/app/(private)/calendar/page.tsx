'use client';

import { useAuth } from '@clerk/nextjs';

import { api } from '@workspace/backend/_generated/api';
import { useCalendar } from '@workspace/layout/hooks/use-calendar';
import { PostsCalendar } from '@workspace/publishing/components/posts-calendar';

export default function Page() {
  const { isLoaded } = useAuth();

  const calendar = useCalendar(api.posts.clientList, isLoaded ? {} : 'skip');

  return (
    <PostsCalendar
      calendar={calendar}
      path="/posts"
    />
  );
}
