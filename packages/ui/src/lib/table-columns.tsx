import { type ColumnDef, type ColumnHelper, type Row, createColumnHelper, createSortedRowModel, rowSortingFeature, tableFeatures } from '@tanstack/react-table';
import { format } from 'date-fns';
import { StarIcon } from 'lucide-react';

import { CornerIcon } from '@workspace/ui/components/custom/corner-icon';

export interface TableRecord {
  _id: string;
  _creationTime?: number;
  updated: number;
}

export const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  columnMeta: {} as { className?: string },
  tableMeta: {} as { onOpen?: (record: never) => void }
});

export type TableFeatures = typeof features;
export type TableColumn<T extends TableRecord> = ColumnDef<TableFeatures, T, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- Each Column Has Its Own Value

interface NameOptions<T> {
  renderIcon: (record: T) => React.ReactNode;
  getName: (record: T) => string;
  isStarred: (record: T) => boolean;
}

// Columns That Every Table Shares
function createHelper<T extends TableRecord>({ accessor, display }: ColumnHelper<TableFeatures, T>) {
  const date = (id: '_creationTime' | 'updated', header: string, className: string) =>
    accessor((record) => record[id], {
      id,
      header,
      meta: { className },
      cell: ({ getValue }) => <span className="text-muted-foreground">{format(getValue()!, 'MMM dd, yyyy')}</span>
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
            <span className="w-35 max-w-120 truncate font-medium md:w-fit">{getValue()}</span>
          </div>
        )
      }),
    created: () => date('_creationTime', 'Created', 'hidden lg:table-cell'),
    updated: () => date('updated', 'Updated', 'hidden md:table-cell'),
    actions: (renderMenu: (record: T, onOpen: () => void) => React.ReactNode) =>
      display({
        id: 'actions',
        header: 'Actions',
        meta: { className: 'text-right' },
        cell: ({ row, table }) => renderMenu(row.original, () => table.options.meta?.onOpen?.(row.original as never))
      })
  };
}

// Defined Once Outside the Components, so Their Cells Keep Their State
export function createColumns<T extends TableRecord>(getColumns: (helper: ReturnType<typeof createHelper<T>>) => TableColumn<T>[]) {
  return getColumns(createHelper(createColumnHelper<TableFeatures, T>()));
}

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' }); // Ignores Accents and Capitals

export function sortValues<T extends TableRecord>(a: Row<TableFeatures, T>, b: Row<TableFeatures, T>, id: string) {
  const [first, second] = [a.getValue(id), b.getValue(id)];
  return typeof first === 'number' && typeof second === 'number' ? first - second : collator.compare(String(first), String(second));
}
