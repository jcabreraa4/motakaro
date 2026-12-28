import { useEffect, useRef } from 'react';

import { type ColumnSort, functionalUpdate, useTable } from '@tanstack/react-table';
import { ArrowDownIcon, ArrowUpIcon, ChevronsUpDownIcon } from 'lucide-react';

import { Button } from '@workspace/ui/components/button';
import { Spinner } from '@workspace/ui/components/spinner';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@workspace/ui/components/table';
import { type TableColumn, type TableRecord, features, sortValues } from '@workspace/ui/lib/table-columns';
import { cn } from '@workspace/ui/lib/utils';

const sortIcons = { asc: ArrowUpIcon, desc: ArrowDownIcon };

// Long Lists That the Backend Sends in Parts, Already Sorted
export interface TablePages {
  hasMore: boolean;
  loadMore: () => void;
  sort?: ColumnSort;
  onSort?: (sort?: ColumnSort) => void; // Not Available in Searches
}

interface DataTableProps<T extends TableRecord> {
  columns: TableColumn<T>[];
  records: T[];
  pages?: TablePages; // The Rest Are Complete and Sorted Here
  onOpen?: (record: T) => void;
}

export function DataTable<T extends TableRecord>({ columns, records, pages, onOpen }: DataTableProps<T>) {
  const sorting = pages?.sort ? [pages.sort] : [];
  const table = useTable({
    features,
    columns,
    data: records,
    meta: { onOpen },
    getRowId: (record) => record._id,
    defaultColumn: { sortFn: sortValues, sortUndefined: 'last' },
    enableMultiSort: false,
    ...(pages && {
      manualSorting: true,
      enableSorting: !!pages.onSort,
      state: { sorting },
      onSortingChange: (updater) => pages.onSort?.(functionalUpdate(updater, sorting)[0])
    })
  });

  // Load the Next Records Before Reaching the End
  const loaderRef = useRef<HTMLDivElement>(null);
  const { hasMore, loadMore } = pages ?? {};
  useEffect(() => {
    if (!loaderRef.current || !loadMore) return;
    const observer = new IntersectionObserver(([entry]) => entry?.isIntersecting && loadMore(), { root: loaderRef.current.parentElement, rootMargin: '600px' });
    observer.observe(loaderRef.current);
    return () => observer.disconnect();
  }, [hasMore, loadMore]);

  return (
    <section className="h-0 flex-1 overflow-auto *:data-[slot=table-container]:overflow-visible">
      <Table>
        <TableHeader className="sticky top-0 z-20 bg-background">
          <TableRow className="border-none hover:bg-transparent">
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
              className={cn('h-14', onOpen && 'cursor-pointer')}
            >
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
      {hasMore && (
        <div
          ref={loaderRef}
          className="flex h-14 items-center justify-center"
        >
          <Spinner />
        </div>
      )}
    </section>
  );
}
