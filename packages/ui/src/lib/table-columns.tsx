import { type ColumnDef, type ColumnHelper, type Row, createColumnHelper, createSortedRowModel, rowSortingFeature, tableFeatures } from '@tanstack/react-table';
import { format } from 'date-fns';
import { StarIcon } from 'lucide-react';

import { CornerIcon } from '@workspace/ui/components/custom/corner-icon';
import { formatAgo } from '@workspace/ui/lib/format-ago';

export interface TableRecord {
  _id: string;
  _creationTime?: number;
  updated: number;
}

export const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  columnMeta: {} as { className?: string }, // Hidden by the Width of the Table
  tableMeta: {} as { onOpen?: (record: never) => void }
});

export type TableFeatures = typeof features;
export type TableColumn<T extends TableRecord> = ColumnDef<TableFeatures, T, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- Each Column Has Its Own Value

interface NameOptions<T> {
  renderIcon: (record: T) => React.ReactNode;
  getName: (record: T) => string;
  isStarred: (record: T) => boolean;
}

// Shared by Every Table
function createHelper<T extends TableRecord>({ accessor, display }: ColumnHelper<TableFeatures, T>) {
  const date = (id: '_creationTime' | 'updated', header: string, className: string, toText: (date: number) => string) =>
    accessor((record) => record[id], {
      id,
      header,
      meta: { className },
      cell: ({ getValue }) => <span className="text-muted-foreground">{toText(getValue()!)}</span>
    });

  return {
    accessor,
    name: ({ renderIcon, getName, isStarred }: NameOptions<T>) =>
      accessor(getName, {
        id: 'name',
        header: 'Name',
        cell: ({ row, getValue }) => (
          <div className="flex items-center gap-3.5">
            <div className="flex w-9 justify-center">
              <div className="relative">
                {renderIcon(row.original)}
                {isStarred(row.original) && (
                  <CornerIcon
                    icon={StarIcon}
                    label="Starred"
                  />
                )}
              </div>
            </div>
            <span className="max-w-22 truncate font-medium @lg:max-w-35 @4xl:max-w-44 @6xl:max-w-80 @7xl:max-w-120">{getValue()}</span>
          </div>
        )
      }),
    created: () => date('_creationTime', 'Created', 'hidden @5xl:table-cell', (date) => format(date, 'MMM dd, yyyy')),
    updated: () => date('updated', 'Updated', 'hidden @4xl:table-cell', formatAgo),
    actions: (renderMenu: (record: T, onOpen: () => void) => React.ReactNode) =>
      display({
        id: 'actions',
        header: 'Actions',
        meta: { className: 'text-right' },
        cell: ({ row, table }) => renderMenu(row.original, () => table.options.meta?.onOpen?.(row.original as never))
      })
  };
}

// Define Outside Components
export function createColumns<T extends TableRecord>(getColumns: (helper: ReturnType<typeof createHelper<T>>) => TableColumn<T>[]) {
  return getColumns(createHelper(createColumnHelper<TableFeatures, T>()));
}

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' }); // Ignores Accents and Capitals

export function sortValues<T extends TableRecord>(a: Row<TableFeatures, T>, b: Row<TableFeatures, T>, id: string) {
  const [first, second] = [a.getValue(id), b.getValue(id)];
  return typeof first === 'number' && typeof second === 'number' ? first - second : collator.compare(String(first), String(second));
}
