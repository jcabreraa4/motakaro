import { useState } from 'react';

import { useMutation } from 'convex/react';
import { RotateCcwIcon, SaveIcon } from 'lucide-react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { Invoice } from '@workspace/backend/schema';
import { showError } from '@workspace/sentry/utils/show-error';
import { Button } from '@workspace/ui/components/button';
import { SwitchField } from '@workspace/ui/components/custom/switch-field';
import { Label } from '@workspace/ui/components/label';
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from '@workspace/ui/components/sheet';
import { Textarea } from '@workspace/ui/components/textarea';
import { cn } from '@workspace/ui/lib/utils';

interface InvoicesUpdateProps {
  invoice: Invoice;
  children: React.ReactNode;
}

// Name and Amount Come From the Payment, so They Can Not Be Changed
export function InvoicesUpdate({ invoice, children }: InvoicesUpdateProps) {
  const updateInvoice = useMutation(api.invoices.update);

  const original = { note: invoice.note, starred: invoice.starred };

  const [open, setOpen] = useState(false);
  const [info, setInfo] = useState(original);

  function handleOpen(value: boolean) {
    setOpen(value);
    setInfo(original);
  }

  function handleUpdate() {
    updateInvoice({ id: invoice._id, note: info.note, starred: info.starred })
      .then(() => {
        setOpen(false);
        toast.success('Invoice updated successfully.');
      })
      .catch(showError);
  }

  return (
    <Sheet
      open={open}
      onOpenChange={handleOpen}
    >
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent onOpenAutoFocus={(e) => e.preventDefault()}>
        <SheetHeader>
          <SheetTitle>Update Invoice</SheetTitle>
          <SheetDescription className="md:hidden">Update invoice information.</SheetDescription>
          <SheetDescription className="hidden md:block">Update selected invoice&apos;s information.</SheetDescription>
        </SheetHeader>
        <div className="grid flex-1 auto-rows-min gap-4 overflow-y-auto px-4 lg:gap-5">
          <div className="flex flex-col gap-2">
            <Label htmlFor="note">Note</Label>
            <Textarea
              id="note"
              value={info.note}
              onChange={(e) => setInfo({ ...info, note: e.target.value })}
              className={cn('h-20', info.note !== original.note && 'border-red-500')}
            />
          </div>
          <SwitchField
            label="Starred"
            checked={info.starred}
            onCheckedChange={(starred) => setInfo({ ...info, starred })}
            isChanged={info.starred !== original.starred}
            className="hidden xl:flex"
          />
        </div>
        <SheetFooter>
          <Button
            disabled={JSON.stringify(info) === JSON.stringify(original)}
            variant="outline"
            className="hidden xl:flex"
            onClick={() => setInfo(original)}
          >
            <RotateCcwIcon />
            Clear Changes
          </Button>
          <Button onClick={handleUpdate}>
            <SaveIcon />
            Update Invoice
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
