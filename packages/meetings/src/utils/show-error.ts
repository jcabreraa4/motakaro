import { ConvexError } from 'convex/values';
import { toast } from 'sonner';

export function showError(error: unknown) {
  toast.error(error instanceof ConvexError && typeof error.data === 'string' ? error.data : 'An internal error has occurred.');
}
