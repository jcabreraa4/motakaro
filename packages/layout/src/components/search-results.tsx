import type { PaginatedQueryArgs, PaginatedQueryItem, PaginatedQueryReference } from 'convex/react';
import type { LucideIcon } from 'lucide-react';

import { usePages } from '@workspace/layout/hooks/use-pages';
import { CommandGroup, CommandItem, CommandShortcut } from '@workspace/ui/components/command';

const maxResults = 5;

interface SearchResultsProps<Query extends PaginatedQueryReference> {
  noun: string;
  title: string;
  icon: LucideIcon;
  query: Query;
  args: Omit<PaginatedQueryArgs<Query>, 'sort'>;
  path: string; // Of Its Section
  getName: (record: PaginatedQueryItem<Query>) => string;
  getDetail?: (record: PaginatedQueryItem<Query>) => string | undefined; // After the Name
  onOpen: (path: string) => void;
}

// First Ones of a Section
export function SearchResults<Query extends PaginatedQueryReference>({ noun, title, icon: Icon, query, args, path, getName, getDetail, onOpen }: SearchResultsProps<Query>) {
  const { records } = usePages(query, args, maxResults * 2);

  if (!records?.length) return null;

  return (
    <CommandGroup heading={title}>
      {records.slice(0, maxResults).map((record) => (
        <CommandItem
          key={record._id}
          value={record._id}
          onSelect={() => onOpen(`${path}/${record._id}`)}
        >
          <Icon />
          <span className="truncate">{getName(record) || `Untitled ${noun}`}</span>
          <CommandShortcut className="max-w-1/2 shrink-0 truncate tracking-normal">{getDetail?.(record)}</CommandShortcut>
        </CommandItem>
      ))}
    </CommandGroup>
  );
}
