import { useEffect, useRef } from 'react';

import { type ColumnDef, createColumnHelper, tableFeatures, useTable } from '@tanstack/react-table';

import { Spinner } from '@workspace/ui/components/spinner';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@workspace/ui/components/table';

// Records Arrive Sorted and Filtered by the Backend
const features = tableFeatures({ columnMeta: {} as { className?: string } });

export const createColumns = <T extends { _id: string }>() => createColumnHelper<typeof features, T>();

interface DataTableProps<T extends { _id: string }> {
  columns: ColumnDef<typeof features, T>[];
  records: T[];
  hasMore: boolean;
  loadMore: () => void;
  onOpen: (record: T) => void;
}

export function DataTable<T extends { _id: string }>({ columns, records, hasMore, loadMore, onOpen }: DataTableProps<T>) {
  const table = useTable({ features, columns, data: records, getRowId: (record) => record._id });
  const loaderRef = useRef<HTMLDivElement>(null);

  // Load the Next Records Before Reaching the End
  useEffect(() => {
    if (!loaderRef.current) return;
    const observer = new IntersectionObserver(([entry]) => entry?.isIntersecting && loadMore(), { root: loaderRef.current.parentElement, rootMargin: '600px' });
    observer.observe(loaderRef.current);
    return () => observer.disconnect();
  }, [hasMore, loadMore]);

  return (
    <section className="h-0 flex-1 overflow-y-auto">
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((group) => (
            <TableRow
              key={group.id}
              className="border-none hover:bg-transparent"
            >
              {group.headers.map((header) => (
                <TableHead
                  key={header.id}
                  className={header.column.columnDef.meta?.className}
                >
                  <table.FlexRender header={header} />
                </TableHead>
              ))}
            </TableRow>
          ))}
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
