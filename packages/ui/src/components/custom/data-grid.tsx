import { Fragment } from 'react';

import { LoadMore, type LoadMoreProps } from '@workspace/ui/components/custom/load-more';

interface DataGridProps<T> {
  records: T[];
  pages?: LoadMoreProps; // Long Lists Arrive in Parts
  isStarred: (record: T) => boolean;
  renderItem: (record: T) => React.ReactNode;
}

// Starred Go First, in Their Own Rows
export function DataGrid<T extends { _id: string }>({ records, pages, isStarred, renderItem }: DataGridProps<T>) {
  const groups = [records.filter(isStarred), records.filter((record) => !isStarred(record))].filter((group) => group.length);

  return (
    <section className="@container flex min-h-0 flex-1 flex-col gap-8 overflow-y-auto">
      {groups.map((group) => (
        <div
          key={String(isStarred(group[0]!))}
          className="grid grid-flow-row grid-cols-1 gap-8 @lg:grid-cols-2 @4xl:grid-cols-3 @6xl:grid-cols-4"
        >
          {group.map((record) => (
            <Fragment key={record._id}>{renderItem(record)}</Fragment>
          ))}
        </div>
      ))}
      {pages && <LoadMore {...pages} />}
      <div className="py-0.5 lg:hidden" />
    </section>
  );
}
