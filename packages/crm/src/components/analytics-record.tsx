import { useQuery } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';
import { AnalyticsCards } from '@workspace/crm/components/analytics-cards';
import { AnalyticsChart } from '@workspace/crm/components/analytics-chart';
import { getMonths, getPeriodStart } from '@workspace/crm/utils/analytics-data';
import { EmptyText } from '@workspace/ui/components/custom/empty-text';
import { Skeleton } from '@workspace/ui/components/skeleton';

interface AnalyticsRecordProps {
  months: number;
  organizationId?: string | null;
}

// Inside the Chat
export function AnalyticsRecord({ months, organizationId }: AnalyticsRecordProps) {
  const opportunities = useQuery(api.analytics.list, { from: getPeriodStart(months), organizationId: (organizationId as Id<'organizations'>) ?? undefined });

  if (!opportunities) return <Skeleton className="h-64" />;

  if (opportunities.length === 0) return <EmptyText noun="opportunities" />;

  return (
    <div className="flex flex-col gap-3 md:gap-4">
      <AnalyticsCards opportunities={opportunities} />
      <AnalyticsChart months={getMonths(opportunities, months)} />
    </div>
  );
}
