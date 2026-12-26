import { useState } from 'react';

import { useAction } from 'convex/react';
import { ConvexError } from 'convex/values';
import { PlusIcon } from 'lucide-react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import { showError } from '@workspace/sentry/utils/show-error';
import { Button } from '@workspace/ui/components/button';
import { Input } from '@workspace/ui/components/input';
import { Label } from '@workspace/ui/components/label';
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from '@workspace/ui/components/sheet';

// Lowercase Letters, Digits and Hyphens
function getSlug(name: string) {
  return name
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function OrganizationsCreate({ children }: { children: React.ReactNode }) {
  const createOrganization = useAction(api.organizations.create);

  const [open, setOpen] = useState(false);
  const [info, setInfo] = useState({ name: '', slug: '' });
  const [loading, setLoading] = useState(false);

  // Slug Follows the Name Until Edited
  function handleName(name: string) {
    setInfo({ name, slug: info.slug === getSlug(info.name) ? getSlug(name) : info.slug });
  }

  async function handleCreate() {
    setLoading(true);
    await createOrganization({ name: info.name.trim(), slug: info.slug })
      .then(() => {
        setOpen(false);
        toast.success('Organization created successfully.');
        setInfo({ name: '', slug: '' });
      })
      .catch((error) => {
        // Expected Errors Explain What Happened
        if (error instanceof ConvexError && typeof error.data === 'string') toast.error(error.data);
        else showError(error);
      });
    setLoading(false);
  }

  return (
    <Sheet
      open={open}
      onOpenChange={setOpen}
    >
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent onOpenAutoFocus={(e) => e.preventDefault()}>
        <SheetHeader>
          <SheetTitle>Create Organization</SheetTitle>
          <SheetDescription className="md:hidden">Specify organization information.</SheetDescription>
          <SheetDescription className="hidden md:block">Specify new organization&apos;s information.</SheetDescription>
        </SheetHeader>
        <div className="grid flex-1 auto-rows-min gap-4 overflow-y-auto px-4 lg:gap-5">
          <div className="flex flex-col gap-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              placeholder="Untitled Organization"
              value={info.name}
              onChange={(e) => handleName(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="slug">Slug</Label>
            <Input
              id="slug"
              placeholder="untitled-organization"
              value={info.slug}
              onChange={(e) => setInfo({ ...info, slug: e.target.value })}
            />
          </div>
        </div>
        <SheetFooter>
          <Button
            disabled={!info.name.trim() || !info.slug || loading}
            onClick={handleCreate}
          >
            <PlusIcon />
            Create Organization
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
