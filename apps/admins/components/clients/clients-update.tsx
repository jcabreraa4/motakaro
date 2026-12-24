import { useState } from 'react';

import { useAction, useMutation } from 'convex/react';
import { RotateCcwIcon, SaveIcon } from 'lucide-react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { Client } from '@workspace/backend/schema';
import { Button } from '@workspace/ui/components/button';
import { Input } from '@workspace/ui/components/input';
import { Label } from '@workspace/ui/components/label';
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from '@workspace/ui/components/sheet';
import { Textarea } from '@workspace/ui/components/textarea';
import { cn } from '@workspace/ui/lib/utils';

const fields = [
  { key: 'name', label: 'Name', placeholder: 'John' },
  { key: 'surname', label: 'Surname', placeholder: 'Doe' },
  { key: 'phone', label: 'Phone', placeholder: '+1 (555) 123-4567' },
  { key: 'twitter', label: 'Twitter', placeholder: 'https://twitter.com/username' },
  { key: 'linkedin', label: 'LinkedIn', placeholder: 'https://linkedin.com/in/username' }
] as const;

function getInfo(client: Client) {
  return {
    name: client.name,
    surname: client.surname,
    phone: client.phone ?? '',
    twitter: client.twitter ?? '',
    linkedin: client.linkedin ?? '',
    note: client.note ?? ''
  };
}

interface ClientsUpdateProps {
  client: Client;
  children: React.ReactNode;
}

export function ClientsUpdate({ client, children }: ClientsUpdateProps) {
  const updateClient = useMutation(api.clients.update);
  const renameClient = useAction(api.clients.rename);

  const original = getInfo(client);

  const [open, setOpen] = useState(false);
  const [info, setInfo] = useState(original);

  function handleOpen(value: boolean) {
    setOpen(value);
    setInfo(original);
  }

  async function handleUpdate() {
    const { name, surname, ...data } = info;
    try {
      if (name !== original.name || surname !== original.surname) await renameClient({ clerkId: client.clerkId, name, surname });
      await updateClient({ id: client._id, ...data });
      setOpen(false);
      toast.success('Client updated successfully.');
    } catch {
      toast.error('An internal error has occurred.');
    }
  }

  return (
    <Sheet
      open={open}
      onOpenChange={handleOpen}
    >
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent onOpenAutoFocus={(e) => e.preventDefault()}>
        <SheetHeader>
          <SheetTitle>Update Client</SheetTitle>
          <SheetDescription className="md:hidden">Update client information.</SheetDescription>
          <SheetDescription className="hidden md:block">Update selected client&apos;s information.</SheetDescription>
        </SheetHeader>
        <div className="grid flex-1 auto-rows-min gap-4 overflow-y-auto px-4 lg:gap-5">
          {fields.map(({ key, label, placeholder }) => (
            <div
              key={key}
              className="flex flex-col gap-2"
            >
              <Label htmlFor={key}>{label}</Label>
              <Input
                id={key}
                placeholder={placeholder}
                value={info[key]}
                onChange={(e) => setInfo({ ...info, [key]: e.target.value })}
                className={cn(info[key] !== original[key] && 'border-red-500')}
              />
            </div>
          ))}
          <div className="flex flex-col gap-2">
            <Label htmlFor="note">Note</Label>
            <Textarea
              id="note"
              value={info.note}
              onChange={(e) => setInfo({ ...info, note: e.target.value })}
              className={cn('h-20', info.note !== original.note && 'border-red-500')}
            />
          </div>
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
            Update Client
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
