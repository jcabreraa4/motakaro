import { captureException } from '@sentry/nextjs';
import { toast } from 'sonner';

// Unexpected Errors Also Reach Sentry
export function showError(error: unknown) {
  captureException(error);
  toast.error('Something went wrong.');
}
