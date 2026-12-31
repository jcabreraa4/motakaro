import { useState } from 'react';

import { useAction } from 'convex/react';
import { SearchIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Person } from '@workspace/backend/schema';
import { type ContactField, contactOptions } from '@workspace/crm/utils/people-data';
import { ActionDialog } from '@workspace/layout/components/action-dialog';
import { Button } from '@workspace/ui/components/button';
import { Spinner } from '@workspace/ui/components/spinner';
import { ToggleGroup, ToggleGroupItem } from '@workspace/ui/components/toggle-group';

const messages = { missing: 'Nothing was found.', failed: 'The search failed.' };

// Finds Contact Data
export function PeopleEnrich({ person }: { person: Person }) {
  const enrichPerson = useAction(api.people.enrich);

  const [fields, setFields] = useState<ContactField[]>([]);

  const { status } = person.enrichment ?? {};
  const missing = contactOptions.filter(({ field }) => !person[field]);
  const canSearch = person.linkedin || (person.surname && person.companyId);

  if (!missing.length) return null;

  return (
    <section className="flex flex-col gap-2">
      <ActionDialog
        title="Find Contact"
        description={`Choose what you need from ${person.name}.`}
        icon={SearchIcon}
        disabled={!fields.length}
        onOpen={() => setFields(missing.slice(0, 1).map(({ field }) => field))} // The Cheapest One
        onAction={() => enrichPerson({ id: person._id, fields })}
        trigger={
          <Button
            variant="outline"
            disabled={status === 'searching' || !canSearch}
          >
            {status === 'searching' ? <Spinner /> : <SearchIcon />}
            {status === 'searching' ? 'Searching' : 'Find Contact'}
          </Button>
        }
      >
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
      </ActionDialog>
      {!canSearch && <p className="text-sm text-muted-foreground">Add their LinkedIn, or their surname and company.</p>}
      {(status === 'missing' || status === 'failed') && <p className="text-sm text-muted-foreground">{messages[status]}</p>}
    </section>
  );
}
