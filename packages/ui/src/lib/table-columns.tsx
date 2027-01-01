import { type ColumnDef, type ColumnHelper, type Row, createColumnHelper, createSortedRowModel, rowSelectionFeature, rowSortingFeature, tableFeatures } from '@tanstack/react-table';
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
  rowSelectionFeature,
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
        meta: { className: 'w-1/2 max-w-0 @4xl:w-2/5' }, // Cut by the Space Left
        cell: ({ row, getValue }) => (
          <div className="flex items-center gap-3.5">
            <div className="flex w-9 shrink-0 justify-center">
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
            <span className="truncate font-medium">{getValue()}</span>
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
