import { useRef, useState } from 'react';

import { useMutation } from 'convex/react';
import { PlusIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';
import type { CompanyOption } from '@workspace/crm/utils/people-data';
import { usePages } from '@workspace/layout/hooks/use-pages';
import { showConvexError } from '@workspace/sentry/utils/show-error';
import { Button } from '@workspace/ui/components/button';
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from '@workspace/ui/components/combobox';

interface CompaniesSelectProps {
  id?: string;
  organizationId?: Id<'organizations'>;
  value: CompanyOption | null;
  onValueChange: (company: CompanyOption | null) => void;
  className?: string;
}

// There Can Be Thousands, so the Search Is Done by the Backend
export function CompaniesSelect({ id, organizationId, value, onValueChange, className }: CompaniesSelectProps) {
  const createCompany = useMutation(api.companies.create);

  const container = useRef<HTMLDivElement>(null); // Keeps the List Inside the Sheet
  const [open, setOpen] = useState(false);
  const [text, setText] = useState(value?.name ?? '');

  const search = text === value?.name ? '' : text.trim(); // The Selected One Shows All of Them
  const { records: companies } = usePages(api.companies.browse, open ? { organizationId, search } : 'skip');
  const canCreate = !!search && !!companies && !companies.some(({ name }) => name.toLowerCase() === search.toLowerCase());

  function handleSelect(company: CompanyOption | null) {
    onValueChange(company && { _id: company._id, name: company.name });
    setText(company?.name ?? '');
    setOpen(false);
  }

  function handleCreate() {
    createCompany({ name: search, organizationId })
      .then((_id) => handleSelect({ _id, name: search }))
      .catch(showConvexError);
  }

  return (
    <div ref={container}>
      <Combobox
        items={companies ?? []}
        filter={null}
        open={open}
        onOpenChange={(open) => {
          setOpen(open);
          if (!open) setText(value?.name ?? '');
        }}
        value={value}
        onValueChange={handleSelect}
        inputValue={text}
        onInputValueChange={setText}
        itemToStringLabel={(company) => company.name}
        isItemEqualToValue={(a, b) => a._id === b._id}
      >
        <ComboboxInput
          id={id}
          aria-label="Company"
          showClear={!!value}
          placeholder="Select Company"
          className={className}
        />
        <ComboboxContent container={container}>
          {!canCreate && <ComboboxEmpty>{companies ? 'No Companies Found' : 'Loading Companies'}</ComboboxEmpty>}
          <ComboboxList>
            {(company: CompanyOption) => (
              <ComboboxItem
                key={company._id}
                value={company}
                className="cursor-pointer"
              >
                {company.name || 'Untitled Company'}
              </ComboboxItem>
            )}
          </ComboboxList>
          {canCreate && (
            <Button
              variant="ghost"
              size="sm"
              className="m-1 max-w-full justify-start"
              onClick={handleCreate}
            >
              <PlusIcon />
              <span className="truncate">Create {search}</span>
            </Button>
          )}
        </ComboboxContent>
      </Combobox>
    </div>
  );
}
