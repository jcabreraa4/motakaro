import { useRef } from 'react';

import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from '@workspace/ui/components/combobox';

import { useOrganizations } from '@/hooks/use-organizations';

interface OrganizationsSelectProps {
  id?: string;
  value: string;
  onValueChange: (clerkId: string) => void;
  className?: string;
}

export function OrganizationsSelect({ id, value, onValueChange, className }: OrganizationsSelectProps) {
  const { organizations = [] } = useOrganizations();

  const container = useRef<HTMLDivElement>(null); // Keep Inside the Sheet

  return (
    <div ref={container}>
      <Combobox
        autoHighlight
        items={organizations}
        value={organizations.find((organization) => organization.clerkId === value) ?? null}
        onValueChange={(organization) => onValueChange(organization?.clerkId ?? '')}
        itemToStringLabel={(organization) => organization.name}
        isItemEqualToValue={(a, b) => a._id === b._id}
        filter={({ name, slug }, query) => `${name} ${slug}`.toLowerCase().includes(query.toLowerCase())}
      >
        <ComboboxInput
          id={id}
          showClear={!!value}
          placeholder="Select Organization"
          className={className}
        />
        <ComboboxContent container={container}>
          <ComboboxEmpty>No Organizations Found</ComboboxEmpty>
          <ComboboxList>
            {(organization: (typeof organizations)[number]) => (
              <ComboboxItem
                key={organization._id}
                value={organization}
                className="cursor-pointer"
              >
                {organization.name}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
}
