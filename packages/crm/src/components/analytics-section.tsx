import { useAuth } from '@clerk/nextjs';
import { useQuery } from 'convex/react';
import { ChartColumnIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';
import { AnalyticsChart } from '@workspace/crm/components/analytics-chart';
import { AnalyticsSources } from '@workspace/crm/components/analytics-sources';
import { analyticsPeriods, getAnalytics, getMonths, getPeriodStart, getSources } from '@workspace/crm/utils/analytics-data';
import { formatValue } from '@workspace/crm/utils/people-data';
import { InsetSection } from '@workspace/layout/components/inset-section';
import { useParams } from '@workspace/layout/hooks/use-params';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@workspace/ui/components/card';
import { EmptySection } from '@workspace/ui/components/custom/empty-section';
import { GenericLoader } from '@workspace/ui/components/custom/generic-loader';
import { Tabs, TabsList, TabsTrigger } from '@workspace/ui/components/tabs';
import { findOption } from '@workspace/ui/lib/find-option';

interface AnalyticsCardProps {
  title: string;
  value?: string; // Undefined Without Data
  description: string;
}

function AnalyticsCard({ title, value, description }: AnalyticsCardProps) {
  return (
    <Card
      size="sm"
      className="gap-2"
    >
      <CardHeader>
        <CardDescription>{title}</CardDescription>
        <CardTitle className="text-2xl! font-semibold">{value ?? 'No Data'}</CardTitle>
      </CardHeader>
      <CardContent className="text-muted-foreground">{description}</CardContent>
    </Card>
  );
}

// Organization Only in Admins
export function AnalyticsSection({ organizationId }: { organizationId?: Id<'organizations'> }) {
  const { isLoaded } = useAuth();
  const [periodFilter, setPeriodFilter] = useParams('period');

  const period = findOption(analyticsPeriods, periodFilter) ?? '6';
  const months = Number(period);
  const opportunities = useQuery(api.analytics.list, isLoaded ? { from: getPeriodStart(months), organizationId } : 'skip');

  if (!opportunities) return <GenericLoader />;

  const { open, won, lost, value, winRate, cycle, velocity } = getAnalytics(opportunities);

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
          <div className="grid grid-cols-2 gap-3 md:gap-4 @4xl:grid-cols-4">
            <AnalyticsCard
              title="Pipeline Value"
              value={formatValue(value)}
              description={`${open} open opportunities`}
            />
            <AnalyticsCard
              title="Win Rate"
              value={winRate === undefined ? undefined : `${Math.round(winRate * 100)}%`}
              description={`${won} won, ${lost} lost`}
            />
            <AnalyticsCard
              title="Sales Cycle"
              value={cycle === undefined ? undefined : `${Math.round(cycle)} days`}
              description="From interested to won"
            />
            <AnalyticsCard
              title="Pipeline Velocity"
              value={velocity === undefined ? undefined : formatValue(Math.round(velocity))}
              description="Expected value per day"
            />
          </div>
          <div className="grid gap-3 md:gap-4 @4xl:grid-cols-3">
            <AnalyticsChart months={getMonths(opportunities, months)} />
            <AnalyticsSources sources={getSources(opportunities)} />
          </div>
        </>
      )}
    </InsetSection>
  );
}
