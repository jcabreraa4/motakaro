import { XIcon } from 'lucide-react';
import { Dialog as DialogPrimitive } from 'radix-ui';

import { Button } from '@workspace/ui/components/button';
import { TextTooltip } from '@workspace/ui/components/custom/text-tooltip';
import { DialogClose, DialogOverlay, DialogPortal, DialogTitle } from '@workspace/ui/components/dialog';

interface MediaDialogProps {
  name: string;
  actions?: React.ReactNode;
  children: React.ReactNode; // Image or Video
}

// Always on Black
export function MediaDialog({ name, actions, children }: MediaDialogProps) {
  return (
    <DialogPortal>
      <DialogOverlay className="bg-black/80" />
      <DialogPrimitive.Content
        aria-describedby={undefined}
        className="dark fixed inset-0 z-50 m-auto flex size-fit min-w-64 flex-col gap-3 text-foreground outline-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95"
      >
        {/* As Wide as the Media */}
        <div className="flex w-0 min-w-full items-center justify-between gap-3">
          <DialogTitle className="truncate leading-normal">{name}</DialogTitle>
          <div className="flex gap-1">
            {actions}
            <TextTooltip
              text="Close"
              side="bottom"
            >
              <DialogClose asChild>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  aria-label="Close"
                >
                  <XIcon />
                </Button>
              </DialogClose>
            </TextTooltip>
          </div>
        </div>
        <div className="*:mx-auto *:max-h-[80vh] *:max-w-[90vw] *:rounded-xl">{children}</div>
      </DialogPrimitive.Content>
    </DialogPortal>
  );
}
