import { TrashIcon } from 'lucide-react';

import { ActionDialog } from '@workspace/layout/components/action-dialog';

interface RemoveDialogProps {
  noun: string;
  action?: 'Delete' | 'Remove'; // Kept in Other Places
  description?: string;
  onRemove: () => Promise<unknown>;
  onSuccess?: () => void;
  children: React.ReactNode;
}

export function RemoveDialog({ noun, action = 'Delete', description = 'This action cannot be undone.', onRemove, onSuccess, children }: RemoveDialogProps) {
  return (
    <ActionDialog
      isDestructive
      title={`${action} ${noun}`}
      description={
        <>
          <span className="hidden md:inline">Are you sure? </span>
          {description}
        </>
      }
      icon={TrashIcon}
      success={`${noun} ${action.toLowerCase()}d successfully.`}
      onAction={onRemove}
      onSuccess={onSuccess}
      trigger={children}
    />
  );
}
