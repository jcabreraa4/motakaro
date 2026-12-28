import { captureException } from '@sentry/nextjs';
import { ConvexError } from 'convex/values';
import { toast } from 'sonner';

// Unexpected Errors Also Reach Sentry
export function showError(error: unknown) {
  captureException(error);
  toast.error('Something went wrong.');
}

// Convex Errors Explain Themselves
export function showConvexError(error: unknown) {
  if (error instanceof ConvexError && typeof error.data === 'string') toast.error(error.data);
  else showError(error);
}
