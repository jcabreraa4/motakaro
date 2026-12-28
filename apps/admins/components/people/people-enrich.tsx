import { useState } from 'react';

import { useAction } from 'convex/react';
import { SearchIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Person } from '@workspace/backend/schema';
import { type ContactField, contactOptions } from '@workspace/crm/utils/people-data';
import { showConvexError } from '@workspace/sentry/utils/show-error';
import { Button } from '@workspace/ui/components/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@workspace/ui/components/dialog';
import { Spinner } from '@workspace/ui/components/spinner';
import { ToggleGroup, ToggleGroupItem } from '@workspace/ui/components/toggle-group';

const messages = { missing: 'Nothing was found.', failed: 'The search failed.' };

// Finds the Email and Phone That the Person Does Not Have
export function PeopleEnrich({ person }: { person: Person }) {
  const enrichPerson = useAction(api.people.enrich);

  const [open, setOpen] = useState(false);
  const [fields, setFields] = useState<ContactField[]>([]);
  const [loading, setLoading] = useState(false);

  const { status } = person.enrichment ?? {};
  const missing = contactOptions.filter(({ field }) => !person[field]);
  const canSearch = person.linkedin || (person.surname && person.companyId);

  function handleOpen(value: boolean) {
    setOpen(value);
    if (value) setFields(missing.slice(0, 1).map(({ field }) => field)); // The Cheapest One
  }

  async function handleSearch() {
    setLoading(true);
    await enrichPerson({ id: person._id, fields })
      .then(() => setOpen(false))
      .catch(showConvexError);
    setLoading(false);
  }

  if (!missing.length) return null;

  return (
    <section className="flex flex-col gap-2">
      <Dialog
        open={open}
        onOpenChange={handleOpen}
      >
        <DialogTrigger asChild>
          <Button
            variant="outline"
            disabled={status === 'searching' || !canSearch}
          >
            {status === 'searching' ? <Spinner /> : <SearchIcon />}
            {status === 'searching' ? 'Searching' : 'Find Contact'}
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Find Contact</DialogTitle>
            <DialogDescription>Choose what you need from {person.name}.</DialogDescription>
          </DialogHeader>
          <ToggleGroup
            type="multiple"
            variant="outline"
            value={fields}
            onValueChange={(value) => setFields(value as ContactField[])}
            className="w-full"
          >
            {missing.map(({ field, label }) => (
              <ToggleGroupItem
                key={field}
                value={field}
                className="flex-1"
              >
                {label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <DialogFooter>
            <Button
              disabled={loading || !fields.length}
              className="w-full"
              onClick={handleSearch}
            >
              {loading ? <Spinner /> : <SearchIcon />}
              Find Contact
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {!canSearch && <p className="text-sm text-muted-foreground">Add their LinkedIn, or their surname and company.</p>}
      {(status === 'missing' || status === 'failed') && <p className="text-sm text-muted-foreground">{messages[status]}</p>}
    </section>
  );
}
