import { useState } from 'react';

import { PlusIcon, RotateCcwIcon, SaveIcon } from 'lucide-react';
import { toast } from 'sonner';

import { showError } from '@workspace/sentry/utils/show-error';
import { Button } from '@workspace/ui/components/button';
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from '@workspace/ui/components/sheet';
import { Spinner } from '@workspace/ui/components/spinner';

const actions = {
  create: { label: 'Create', hint: 'Specify', target: 'new', icon: PlusIcon },
  update: { label: 'Update', hint: 'Update', target: 'selected', icon: SaveIcon }
};

interface RecordSheetProps<Info> {
  noun: string;
  action: keyof typeof actions;
  original: Info; // Empty When Creating
  isValid?: (info: Info) => boolean;
  onSave: (info: Info) => Promise<unknown>;
  onSuccess?: () => void;
  onError?: (error: unknown) => void;
  trigger?: React.ReactNode;
  secondary?: React.ReactNode; // Another Button Over the Main One
  open?: boolean; // Without a Trigger, Needs a New Key in Each Opening to Start Again
  onOpenChange?: (open: boolean) => void;
  children: (info: Info, setInfo: React.Dispatch<React.SetStateAction<Info>>) => React.ReactNode;
}

// Form to Create or Update Any Record, Its Fields Are the Children
export function RecordSheet<Info>({ noun, action, original, isValid, onSave, onSuccess, onError = showError, trigger, secondary, open, onOpenChange, children }: RecordSheetProps<Info>) {
  const { label, hint, target, icon: Icon } = actions[action];

  const [isOpen, setIsOpen] = useState(false);
  const [info, setInfo] = useState(original);
  const [loading, setLoading] = useState(false);

  function handleOpen(value: boolean) {
    (onOpenChange ?? setIsOpen)(value);
    if (action === 'update' && value) setInfo(original); // Drafts of New Records Are Kept
  }

  async function handleSave() {
    setLoading(true);
    await onSave(info)
      .then(() => {
        handleOpen(false);
        toast.success(`${noun} ${action}d successfully.`);
        if (action === 'create') setInfo(original);
        onSuccess?.();
      })
      .catch(onError);
    setLoading(false);
  }

  return (
    <Sheet
      open={open ?? isOpen}
      onOpenChange={handleOpen}
    >
      {trigger && <SheetTrigger asChild>{trigger}</SheetTrigger>}
      <SheetContent onOpenAutoFocus={(e) => e.preventDefault()}>
        <SheetHeader>
          <SheetTitle>
            {label} {noun}
          </SheetTitle>
          <SheetDescription className="md:hidden">
            {hint} {noun.toLowerCase()} information.
          </SheetDescription>
          <SheetDescription className="hidden md:block">
            {hint} {target} {noun.toLowerCase()}&apos;s information.
          </SheetDescription>
        </SheetHeader>
        <div className="grid flex-1 auto-rows-min gap-4 overflow-y-auto px-4 lg:gap-5">{children(info, setInfo)}</div>
        <SheetFooter>
          {secondary}
          {action === 'update' && (
            <Button
              disabled={JSON.stringify(info) === JSON.stringify(original)}
              variant="outline"
              className="hidden xl:flex"
              onClick={() => setInfo(original)}
            >
              <RotateCcwIcon />
              Clear Changes
            </Button>
          )}
          <Button
            disabled={loading || isValid?.(info) === false}
            onClick={handleSave}
          >
            {loading ? <Spinner /> : <Icon />}
            {label} {noun}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
