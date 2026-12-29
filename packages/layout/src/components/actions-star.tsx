import { StarIcon, StarOffIcon } from 'lucide-react';
import { toast } from 'sonner';

import { showError } from '@workspace/sentry/utils/show-error';
import { ActionsItem } from '@workspace/ui/components/custom/actions-item';

interface ActionsStarProps {
  noun: string;
  isStarred: boolean;
  onUpdate: (isStarred: boolean) => Promise<unknown>;
}

export function ActionsStar({ noun, isStarred, onUpdate }: ActionsStarProps) {
  function handleUpdate() {
    onUpdate(!isStarred)
      .then(() => toast.success(isStarred ? `${noun} unstarred successfully.` : `${noun} starred successfully.`))
      .catch(showError);
  }

  return (
    <ActionsItem
      icon={isStarred ? StarOffIcon : StarIcon}
      label={isStarred ? 'Unmark as Favorite' : 'Mark as Favorite'}
      isKeptOpen
      onClick={handleUpdate}
    />
  );
}
