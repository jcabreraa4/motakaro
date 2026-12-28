import type { LucideIcon } from 'lucide-react';

import { InsetSection } from '@workspace/layout/components/inset-section';
import { EmptySection } from '@workspace/ui/components/custom/empty-section';
import { FilterSelect } from '@workspace/ui/components/custom/filter-select';
import { GenericLoader } from '@workspace/ui/components/custom/generic-loader';
import { SearchInput } from '@workspace/ui/components/custom/search-input';

interface ListSectionProps<T> {
  icon: LucideIcon;
  title: string; // Plural Name of the Records
  noun?: string; // When the Texts Need Another One
  records?: T[]; // Already Filtered, Undefined While Loading
  search: string;
  onSearch: (search: string) => void;
  filter?: Omit<React.ComponentProps<typeof FilterSelect>, 'disabled' | 'className'>;
  view?: React.ReactNode; // Instead of the List, Also When It Is Empty
  renderAction?: (variant: 'outline' | 'default') => React.ReactNode; // Next to the Search, and When There Is Nothing Yet
  children: (records: T[]) => React.ReactNode;
}

// Page of Every List, With Its Search and Its Filter
export function ListSection<T>({ icon, title, noun = title.toLowerCase(), records, search, onSearch, filter, view, renderAction, children }: ListSectionProps<T>) {
  const isFiltered = !!search || !!filter?.value;
  const disabled = !view && !isFiltered && !records?.length;

  return (
    <InsetSection className="flex flex-col gap-3 md:gap-4">
      <section className="flex flex-col gap-3 lg:flex-row lg:gap-4">
        {filter && (
          <FilterSelect
            disabled={disabled}
            {...filter}
          />
        )}
        <SearchInput
          disabled={disabled}
          value={search}
          onValueChange={onSearch}
        />
        {renderAction?.('outline')}
      </section>
      {view ? (
        view
      ) : !records ? (
        <GenericLoader />
      ) : records.length > 0 ? (
        children(records)
      ) : isFiltered ? (
        <EmptySection
          icon={icon}
          title={`No ${title} Found`}
          description={`No ${noun} match your search criteria.`}
        />
      ) : (
        <EmptySection
          icon={icon}
          title={`No ${title} Available`}
          description={`There are currently no ${noun} available.`}
        >
          {renderAction?.('default')}
        </EmptySection>
      )}
    </InsetSection>
  );
}
