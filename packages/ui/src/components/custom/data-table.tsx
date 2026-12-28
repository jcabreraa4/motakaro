import { useEffect, useRef } from 'react';

import { type ColumnDef, type ColumnSort, type SortingState, createColumnHelper, functionalUpdate, rowSortingFeature, tableFeatures, useTable } from '@tanstack/react-table';
import { ArrowDownIcon, ArrowUpIcon, ChevronsUpDownIcon } from 'lucide-react';

import { Button } from '@workspace/ui/components/button';
import { Spinner } from '@workspace/ui/components/spinner';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@workspace/ui/components/table';

// Records Arrive Sorted and Filtered by the Backend
const features = tableFeatures({ rowSortingFeature, columnMeta: {} as { className?: string } });

const sortIcons = { asc: ArrowUpIcon, desc: ArrowDownIcon };

export const createColumns = <T extends { _id: string }>() => createColumnHelper<typeof features, T>();

interface DataTableProps<T extends { _id: string }, S extends ColumnSort> {
  columns: ColumnDef<typeof features, T>[];
  records: T[];
  onOpen: (record: T) => void;

  // Long Lists
  hasMore?: boolean;
  loadMore?: () => void;

  // Sort by Its Columns
  sort?: S;
  onSort?: (sort?: S) => void;
}

export function DataTable<T extends { _id: string }, S extends ColumnSort>({ columns, records, onOpen, hasMore, loadMore, sort, onSort }: DataTableProps<T, S>) {
  const sorting: SortingState = sort ? [sort] : [];
  const table = useTable({
    features,
    columns,
    data: records,
    getRowId: (record) => record._id,
    state: { sorting },
    manualSorting: true,
    enableMultiSort: false,
    enableSorting: !!onSort,
    onSortingChange: (updater) => onSort?.(functionalUpdate(updater, sorting)[0] as S | undefined)
  });
  const loaderRef = useRef<HTMLDivElement>(null);

  // Load the Next Records Before Reaching the End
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
                      className="-ml-2 has-[>svg]:px-2"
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
              className="h-14 cursor-pointer"
            >
              {row.getAllCells().map((cell) => (
                <TableCell
                  key={cell.id}
                  className={cell.column.columnDef.meta?.className}
                  onClick={cell.column.id === 'actions' ? undefined : () => onOpen(row.original)}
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
