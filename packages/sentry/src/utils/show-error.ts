import { captureException } from '@sentry/nextjs';
import { ConvexError } from 'convex/values';
import { toast } from 'sonner';

// Sends Unexpected Ones
export function showError(error: unknown) {
  captureException(error);
  toast.error('Something went wrong.');
}

// Show Convex Errors
export function showConvexError(error: unknown) {
  if (error instanceof ConvexError && typeof error.data === 'string') toast.error(error.data);
  else showError(error);
}
