import { ConvexError } from 'convex/values';
import { toast } from 'sonner';

import { showError } from '@workspace/sentry/utils/show-error';

export function showMeetingError(error: unknown) {
  // Expected Errors Explain What Happened
  if (error instanceof ConvexError && typeof error.data === 'string') toast.error(error.data);
  else showError(error);
}
