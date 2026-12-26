import { SearchIcon, XIcon } from 'lucide-react';

import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@workspace/ui/components/input-group';
import { Kbd, KbdGroup } from '@workspace/ui/components/kbd';

interface SearchInputProps {
  value: string;
  onValueChange: (value: string) => void;
  disabled?: boolean;
}

export function SearchInput({ value, onValueChange, disabled }: SearchInputProps) {
  return (
    <InputGroup className="flex-1">
      <InputGroupInput
        disabled={disabled}
        placeholder="Search..."
        value={value}
        onChange={(e) => onValueChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') onValueChange('');
        }}
      />
      <InputGroupAddon>
        <SearchIcon />
      </InputGroupAddon>
      {value && (
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            className="hover:bg-transparent"
            onClick={() => onValueChange('')}
          >
            <KbdGroup>
              <Kbd>
                <XIcon />
                ESC
              </Kbd>
            </KbdGroup>
          </InputGroupButton>
        </InputGroupAddon>
      )}
    </InputGroup>
  );
}
