import { DetailRow } from '@workspace/ui/components/custom/detail-row';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@workspace/ui/components/select';
import type { Option } from '@workspace/ui/lib/find-option';

interface DetailSelectProps<T extends string> {
  label: string;
  options: Option<T>[];
  value: T;
  onValueChange: (value: T) => void;
  renderValue?: (value: T) => React.ReactNode; // Undefined Shows Its Label
}

// Chosen in Its Place
export function DetailSelect<T extends string>({ label, options, value, onValueChange, renderValue }: DetailSelectProps<T>) {
  return (
    <DetailRow label={label}>
      <Select
        value={value}
        onValueChange={(value) => onValueChange(value as T)}
      >
        <SelectTrigger
          aria-label={label}
          className="w-full border-transparent bg-transparent px-2 text-base shadow-none hover:bg-muted md:text-sm dark:bg-transparent"
        >
          <SelectValue>{renderValue?.(value)}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {options.map((option) => (
              <SelectItem
                key={option.value}
                value={option.value}
              >
                {option.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </DetailRow>
  );
}
