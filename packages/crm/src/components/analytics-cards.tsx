import { getAnalytics } from '@workspace/backend/utils/metrics';
import type { Opportunity } from '@workspace/crm/utils/analytics-data';
import { formatValue } from '@workspace/crm/utils/people-data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@workspace/ui/components/card';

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

export function AnalyticsCards({ opportunities }: { opportunities: Opportunity[] }) {
  const { open, won, lost, value, winRate, cycle, velocity } = getAnalytics(opportunities);

  return (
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
  );
}
