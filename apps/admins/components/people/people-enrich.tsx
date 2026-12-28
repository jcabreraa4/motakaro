import { useState } from 'react';

import { useAction } from 'convex/react';
import { SearchIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Person } from '@workspace/backend/schema';
import { showConvexError } from '@workspace/sentry/utils/show-error';
import { Button } from '@workspace/ui/components/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@workspace/ui/components/dialog';
import { Spinner } from '@workspace/ui/components/spinner';
import { ToggleGroup, ToggleGroupItem } from '@workspace/ui/components/toggle-group';

// Prices of FullEnrich, in Credits
const options = [
  { field: 'email', label: 'Email', cost: 1 },
  { field: 'phone', label: 'Phone', cost: 10 }
] as const;

type Field = (typeof options)[number]['field'];

const messages = { missing: 'Nothing was found.', failed: 'The search failed.' };

// Finds the Email and Phone That the Person Does Not Have
export function PeopleEnrich({ person }: { person: Person }) {
  const obtainCredits = useAction(api.people.credits);
  const enrichPerson = useAction(api.people.enrich);

  const [open, setOpen] = useState(false);
  const [credits, setCredits] = useState<number>();
  const [fields, setFields] = useState<Field[]>([]);
  const [loading, setLoading] = useState(false);

  const { status } = person.enrichment ?? {};
  const missing = options.filter(({ field }) => !person[field]);
  const canSearch = person.linkedin || (person.surname && person.companyId);
  const cost = missing.reduce((total, option) => total + (fields.includes(option.field) ? option.cost : 0), 0);

  function handleOpen(value: boolean) {
    setOpen(value);
    if (!value) return;
    setFields(missing.slice(0, 1).map(({ field }) => field)); // The Cheapest One
    obtainCredits().then(setCredits).catch(showConvexError);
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
            <DialogDescription>Only what is found is charged. {credits !== undefined && `There are ${credits} credits left.`}</DialogDescription>
          </DialogHeader>
          <ToggleGroup
            type="multiple"
            variant="outline"
            value={fields}
            onValueChange={(value) => setFields(value as Field[])}
            className="w-full"
          >
            {missing.map(({ field, label, cost }) => (
              <ToggleGroupItem
                key={field}
                value={field}
                className="flex-1"
              >
                {label}
                <span className="text-muted-foreground">{cost === 1 ? '1 credit' : `${cost} credits`}</span>
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <DialogFooter>
            <Button
              disabled={loading || !cost || credits === undefined || cost > credits}
              className="w-full"
              onClick={handleSearch}
            >
              {loading ? <Spinner /> : <SearchIcon />}
              {credits !== undefined && cost > credits ? 'Not Enough Credits' : `Find for ${cost} ${cost === 1 ? 'Credit' : 'Credits'}`}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {!canSearch && <p className="text-sm text-muted-foreground">Add their LinkedIn, or their surname and company.</p>}
      {(status === 'missing' || status === 'failed') && <p className="text-sm text-muted-foreground">{messages[status]}</p>}
    </section>
  );
}
