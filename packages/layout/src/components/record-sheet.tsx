import { useState } from 'react';

import { PlusIcon, RotateCcwIcon, SaveIcon, SendIcon } from 'lucide-react';
import { toast } from 'sonner';

import { showError } from '@workspace/sentry/utils/show-error';
import { Button } from '@workspace/ui/components/button';
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from '@workspace/ui/components/sheet';
import { Spinner } from '@workspace/ui/components/spinner';
import { Tabs, TabsList, TabsTrigger } from '@workspace/ui/components/tabs';

const actions = {
  create: { label: 'Create', hint: 'Specify', target: 'new', icon: PlusIcon },
  invite: { label: 'Invite', hint: 'Specify', target: 'new', icon: SendIcon },
  update: { label: 'Update', hint: 'Update', target: 'selected', icon: SaveIcon }
};

type RenderFields<Info> = (info: Info, setInfo: React.Dispatch<React.SetStateAction<Info>>) => React.ReactNode;

interface RecordSheetProps<Info> {
  noun: string;
  action: keyof typeof actions;
  original: Info; // Empty When Creating
  isValid?: (info: Info) => boolean;
  onSave: (info: Info) => Promise<unknown>;
  onSuccess?: () => void;
  onError?: (error: unknown) => void;
  trigger?: React.ReactNode;
  secondary?: (setInfo: React.Dispatch<React.SetStateAction<Info>>) => React.ReactNode; // Second Button
  open?: boolean; // Needs a New Key
  onOpenChange?: (open: boolean) => void;
  clientFields?: RenderFields<Info> | false; // Their Own View
  children: RenderFields<Info>;
}

// Creates, Invites or Updates
export function RecordSheet<Info>({ noun, action, original, isValid, onSave, onSuccess, onError = showError, trigger, secondary, open, onOpenChange, clientFields, children }: RecordSheetProps<Info>) {
  const { label, hint, target, icon: Icon } = actions[action];

  const [isOpen, setIsOpen] = useState(false);
  const [info, setInfo] = useState(original);
  const [view, setView] = useState('admin');
  const [loading, setLoading] = useState(false);

  const renderFields = view === 'client' && clientFields ? clientFields : children;

  function handleOpen(value: boolean) {
    (onOpenChange ?? setIsOpen)(value);
    setView('admin');
    if (action === 'update' && value) setInfo(original); // Keep New Drafts
  }

  async function handleSave() {
    setLoading(true);
    await onSave(info)
      .then(() => {
        handleOpen(false);
        toast.success(`${noun} ${action}d successfully.`);
        if (action !== 'update') setInfo(original);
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
      <SheetContent
        className="data-[side=right]:w-full"
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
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
        {clientFields && (
          <Tabs
            value={view}
            onValueChange={setView}
            className="hidden px-4 xl:flex"
          >
            <TabsList className="w-full">
              <TabsTrigger value="admin">Admin</TabsTrigger>
              <TabsTrigger value="client">Client</TabsTrigger>
            </TabsList>
          </Tabs>
        )}
        <div className="grid flex-1 auto-rows-min grid-cols-1 gap-4 overflow-y-auto px-4 lg:gap-5">{renderFields(info, setInfo)}</div>
        <SheetFooter>
          {secondary?.(setInfo)}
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
