import { useState } from 'react';

import type { LucideIcon } from 'lucide-react';
import { toast } from 'sonner';

import { showConvexError } from '@workspace/sentry/utils/show-error';
import { Button } from '@workspace/ui/components/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@workspace/ui/components/dialog';
import { Spinner } from '@workspace/ui/components/spinner';
import { cn } from '@workspace/ui/lib/utils';

interface ActionDialogProps {
  title: string; // Also in the Button
  description: React.ReactNode;
  icon: LucideIcon;
  isDestructive?: boolean;
  isLarge?: boolean;
  isFocused?: boolean; // Ready to Type
  disabled?: boolean;
  success?: string; // Text of the Toast
  onOpen?: () => void; // Resets the Fields
  onAction: () => Promise<unknown>;
  onSuccess?: () => void;
  onError?: () => void;
  trigger: React.ReactNode;
  children?: React.ReactNode; // Fields
}

// One Action on a Record
export function ActionDialog({ title, description, icon: Icon, isDestructive, isLarge, isFocused, disabled, success, onOpen, onAction, onSuccess, onError, trigger, children }: ActionDialogProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  function handleOpen(value: boolean) {
    setOpen(value);
    if (value) onOpen?.();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await onAction()
      .then(() => {
        setOpen(false);
        if (success) toast.success(success);
        onSuccess?.();
      })
      .catch((error) => {
        showConvexError(error);
        onError?.();
      });
    setLoading(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={handleOpen}
    >
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent
        className={cn('max-h-[90svh] overflow-y-auto', isLarge && 'sm:max-w-3xl')}
        onOpenAutoFocus={(e) => children && !isFocused && e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <form
          className="contents"
          onSubmit={handleSubmit}
        >
          {children}
          <DialogFooter>
            <Button
              type="submit"
              variant={isDestructive ? 'destructive' : 'default'}
              disabled={disabled || loading}
              className="w-full"
            >
              {loading ? <Spinner /> : <Icon />}
              {title}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
