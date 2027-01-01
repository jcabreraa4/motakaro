import { useId, useRef, useState } from 'react';

import { Combobox, ComboboxChip, ComboboxChips, ComboboxChipsInput, ComboboxContent, ComboboxEmpty, ComboboxItem, ComboboxList } from '@workspace/ui/components/combobox';
import { Label } from '@workspace/ui/components/label';

export interface Guest {
  email: string;
  name?: string; // Empty When Written
}

interface GuestsFieldProps {
  value: Guest[];
  onValueChange: (guests: Guest[]) => void;
  options?: Guest[]; // Known People of the Search
  onSearch?: (search: string) => void;
  className?: string;
}

const isEmail = (text: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text);

// Known People and Any Email
export function GuestsField({ value, onValueChange, options = [], onSearch, className }: GuestsFieldProps) {
  const id = useId();
  const container = useRef<HTMLDivElement>(null); // Keep Inside the Dialog
  const anchor = useRef<HTMLDivElement>(null);

  const [text, setText] = useState('');

  const search = text.trim().toLowerCase();
  const items = isEmail(search) && !options.some(({ email }) => email === search) ? [...options, { email: search }] : options;

  function handleSearch(text: string) {
    setText(text);
    onSearch?.(text.trim());
  }

  function handleAdd(emails: string[]) {
    const added = [...new Set(emails)].filter((email) => !value.some((guest) => guest.email === email));
    onValueChange([...value, ...added.map((email) => options.find((option) => option.email === email) ?? { email })]);
  }

  // Also Pasted Lists
  function handleText(text: string) {
    const parts = text.toLowerCase().split(/[\s,;]+/);
    const last = parts.pop()!;
    if (!parts.some(isEmail)) return handleSearch(text);
    handleAdd([...parts, last].filter(isEmail));
    handleSearch(isEmail(last) ? '' : last);
  }

  // Keeps the Email When Leaving
  function handleClear(isChosen?: boolean) {
    if (!isChosen && isEmail(search)) handleAdd([search]);
    handleSearch('');
  }

  return (
    <div
      ref={container}
      className={className}
    >
      <Combobox
        multiple
        autoHighlight
        items={items}
        filter={null}
        value={value}
        onValueChange={(guests) => {
          onValueChange(guests);
          handleSearch('');
        }}
        inputValue={text}
        onInputValueChange={(text, details) => (details.reason === 'input-clear' ? handleClear(details.isItemPress) : handleText(text))}
        itemToStringLabel={(guest) => guest.email}
        isItemEqualToValue={(a, b) => a.email === b.email}
      >
        <div className="flex flex-col gap-2">
          <Label htmlFor={id}>Guests</Label>
          <ComboboxChips ref={anchor}>
            {value.map(({ name, email }) => (
              <ComboboxChip key={email}>{name || email}</ComboboxChip>
            ))}
            <ComboboxChipsInput
              id={id}
              placeholder={value.length ? '' : 'Name or email'}
              onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()} // Never Sends the Form
            />
          </ComboboxChips>
        </div>
        <ComboboxContent
          anchor={anchor}
          container={container}
        >
          <ComboboxEmpty>Write Their Email</ComboboxEmpty>
          <ComboboxList>
            {({ name, email }: Guest) => (
              <ComboboxItem
                key={email}
                value={{ name, email }}
                className="cursor-pointer"
              >
                <span className="truncate">{name || `Invite ${email}`}</span>
                {name && <span className="truncate text-muted-foreground">{email}</span>}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
}
