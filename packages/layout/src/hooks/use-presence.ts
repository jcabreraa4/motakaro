import { useEffect } from 'react';

import { useAuth } from '@clerk/nextjs';
import { captureException } from '@sentry/nextjs';

const interval = 50 * 1000;

// Says That the Person Is Connected While the App Is Open
export function usePresence(update: (args: Record<string, never>) => Promise<unknown>) {
  const { userId } = useAuth();

  useEffect(() => {
    if (!userId) return;

    // Only the First Error Is Reported, or a Forgotten Tab Would Send One Every Time
    let isReported = false;
    function handleUpdate() {
      update({}).catch((error) => {
        if (!isReported) captureException(error);
        isReported = true;
      });
    }

    handleUpdate();
    const timer = setInterval(handleUpdate, interval);
    return () => clearInterval(timer);
  }, [userId, update]);
}
