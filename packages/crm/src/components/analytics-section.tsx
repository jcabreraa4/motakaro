import { useAuth } from '@clerk/nextjs';
import { useQuery } from 'convex/react';
import { ChartColumnIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';
import { getSources } from '@workspace/backend/utils/metrics';
import { AnalyticsCards } from '@workspace/crm/components/analytics-cards';
import { AnalyticsChart } from '@workspace/crm/components/analytics-chart';
import { AnalyticsSources } from '@workspace/crm/components/analytics-sources';
import { analyticsPeriods, getMonths, getPeriodStart } from '@workspace/crm/utils/analytics-data';
import { InsetSection } from '@workspace/layout/components/inset-section';
import { useParams } from '@workspace/layout/hooks/use-params';
import { EmptySection } from '@workspace/ui/components/custom/empty-section';
import { GenericLoader } from '@workspace/ui/components/custom/generic-loader';
import { Tabs, TabsList, TabsTrigger } from '@workspace/ui/components/tabs';
import { findOption } from '@workspace/ui/lib/find-option';

// Organization Only in Admins
export function AnalyticsSection({ organizationId }: { organizationId?: Id<'organizations'> }) {
  const { isLoaded } = useAuth();
  const [periodFilter, setPeriodFilter] = useParams('period');

  const period = findOption(analyticsPeriods, periodFilter) ?? '6';
  const months = Number(period);
  const opportunities = useQuery(api.analytics.list, isLoaded ? { from: getPeriodStart(months), organizationId } : 'skip');

  if (!opportunities) return <GenericLoader />;

  return (
    // Adapts to Section Width
    <InsetSection className="@container flex flex-col gap-3 overflow-y-auto md:gap-4">
      <Tabs
        value={period}
        onValueChange={setPeriodFilter}
      >
        <TabsList>
          {analyticsPeriods.map(({ value, label }) => (
            <TabsTrigger
              key={value}
              value={value}
            >
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      {opportunities.length === 0 ? (
        <EmptySection
          icon={ChartColumnIcon}
          title="No Opportunities Available"
          description="Prospects appear here from the moment they are interested."
        />
      ) : (
        <>
          <AnalyticsCards opportunities={opportunities} />
          <div className="grid gap-3 md:gap-4 @4xl:grid-cols-3">
            <AnalyticsChart months={getMonths(opportunities, months)} />
            <AnalyticsSources sources={getSources(opportunities)} />
          </div>
        </>
      )}
    </InsetSection>
  );
}
