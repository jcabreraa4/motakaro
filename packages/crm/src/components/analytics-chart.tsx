import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';

import type { getMonths } from '@workspace/crm/utils/analytics-data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@workspace/ui/components/card';
import { type ChartConfig, ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent } from '@workspace/ui/components/chart';

const config = {
  new: { label: 'New', color: 'var(--chart-2)' },
  won: { label: 'Won', color: 'var(--primary)' }
} satisfies ChartConfig;

export function AnalyticsChart({ months }: { months: ReturnType<typeof getMonths> }) {
  return (
    <Card className="@4xl:col-span-2">
      <CardHeader>
        <CardTitle>Opportunities</CardTitle>
        <CardDescription>New and won each month</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer
          config={config}
          className="aspect-auto h-64 w-full"
        >
          <BarChart
            accessibilityLayer
            data={months}
            barGap={2}
            maxBarSize={24}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
            />
            <YAxis
              width={24}
              tickLine={false}
              axisLine={false}
              allowDecimals={false}
            />
            <ChartTooltip content={<ChartTooltipContent />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Bar
              dataKey="new"
              fill="var(--color-new)"
              radius={[4, 4, 0, 0]}
            />
            <Bar
              dataKey="won"
              fill="var(--color-won)"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
