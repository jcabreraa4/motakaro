import { type ColumnSort, functionalUpdate, useTable } from '@tanstack/react-table';
import { ArrowDownIcon, ArrowUpIcon, ChevronsUpDownIcon, XIcon } from 'lucide-react';

import { Button } from '@workspace/ui/components/button';
import { Checkbox } from '@workspace/ui/components/checkbox';
import { LoadMore, type LoadMoreProps } from '@workspace/ui/components/custom/load-more';
import { TextTooltip } from '@workspace/ui/components/custom/text-tooltip';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@workspace/ui/components/table';
import { type TableColumn, type TableRecord, features, sortValues } from '@workspace/ui/lib/table-columns';
import { cn } from '@workspace/ui/lib/utils';

const sortIcons = { asc: ArrowUpIcon, desc: ArrowDownIcon };

const selectionClass = 'hidden w-9 pr-0 @2xl:table-cell'; // Not on Mobile

// Sorted by the Backend
export interface TablePages extends LoadMoreProps {
  sort?: ColumnSort;
  onSort?: (sort?: ColumnSort) => void; // Not Available in Searches
}

interface DataTableProps<T extends TableRecord> {
  columns: TableColumn<T>[];
  records: T[];
  pages?: TablePages; // Sorted Here by Default
  onOpen?: (record: T) => void;
  renderSelection?: (records: T[]) => React.ReactNode; // Actions for Several
}

export function DataTable<T extends TableRecord>({ columns, records, pages, onOpen, renderSelection }: DataTableProps<T>) {
  const sorting = pages?.sort ? [pages.sort] : [];
  const table = useTable({
    features,
    columns,
    data: records,
    meta: { onOpen },
    getRowId: (record) => record._id,
    defaultColumn: { sortFn: sortValues, sortUndefined: 'last' },
    enableMultiSort: false,
    enableRowSelection: !!renderSelection,
    ...(pages && {
      manualSorting: true,
      enableSorting: !!pages.onSort,
      state: { sorting },
      onSortingChange: (updater) => pages.onSort?.(functionalUpdate(updater, sorting)[0])
    })
  });

  const selected = table.getSelectedRowModel().rows.map((row) => row.original);

  return (
    <div className="relative flex h-0 flex-1 flex-col">
      <section className="@container h-0 flex-1 overflow-auto *:data-[slot=table-container]:overflow-visible">
        <Table>
          <TableHeader className="sticky top-0 z-20 bg-background">
            <TableRow className="border-none hover:bg-transparent">
              {renderSelection && (
                <TableHead className={selectionClass}>
                  <Checkbox
                    aria-label="Select All"
                    checked={table.getIsAllRowsSelected() || (selected.length > 0 && 'indeterminate')}
                    onCheckedChange={(checked) => table.toggleAllRowsSelected(checked === true)}
                  />
                </TableHead>
              )}
              {table.getFlatHeaders().map((header) => {
                const { column } = header;
                const sorted = column.getIsSorted();
                const SortIcon = sorted ? sortIcons[sorted] : ChevronsUpDownIcon;

                return (
                  <TableHead
                    key={header.id}
                    className={column.columnDef.meta?.className}
                    aria-sort={sorted ? (sorted === 'asc' ? 'ascending' : 'descending') : undefined}
                  >
                    {column.getCanSort() ? (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="-mx-2 px-2"
                        onClick={column.getToggleSortingHandler()}
                      >
                        <table.FlexRender header={header} />
                        <SortIcon className={sorted ? undefined : 'text-muted-foreground'} />
                      </Button>
                    ) : (
                      <table.FlexRender header={header} />
                    )}
                  </TableHead>
                );
              })}
            </TableRow>
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                className={cn('h-14 data-[state=selected]:bg-muted/50', onOpen && 'cursor-pointer')}
                data-state={row.getIsSelected() ? 'selected' : undefined}
              >
                {renderSelection && (
                  <TableCell className={selectionClass}>
                    <Checkbox
                      aria-label="Select"
                      checked={row.getIsSelected()}
                      onCheckedChange={(checked) => row.toggleSelected(checked === true)}
                    />
                  </TableCell>
                )}
                {row.getAllCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={cell.column.columnDef.meta?.className}
                    onClick={cell.column.id === 'actions' ? undefined : () => onOpen?.(row.original)}
                  >
                    <table.FlexRender cell={cell} />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {pages && (
          <LoadMore
            hasMore={pages.hasMore}
            loadMore={pages.loadMore}
          />
        )}
      </section>
      {renderSelection && selected.length > 0 && (
        <div className="absolute bottom-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1 rounded-lg border bg-popover p-1.5 shadow-lg">
          <span className="px-2 text-sm whitespace-nowrap text-muted-foreground tabular-nums">{selected.length} Selected</span>
          {renderSelection(selected)}
          <TextTooltip text="Clear">
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label="Clear"
              onClick={() => table.resetRowSelection(true)}
            >
              <XIcon />
            </Button>
          </TextTooltip>
        </div>
      )}
    </div>
  );
}
