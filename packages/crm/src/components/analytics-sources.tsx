import type { getSources } from '@workspace/crm/utils/analytics-data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@workspace/ui/components/card';
import { Progress } from '@workspace/ui/components/progress';

export function AnalyticsSources({ sources }: { sources: ReturnType<typeof getSources> }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Sources</CardTitle>
        <CardDescription>Where opportunities come from</CardDescription>
      </CardHeader>
      <CardContent className="gap-5">
        {sources.map(({ label, total, won }) => (
          <div
            key={label}
            className="flex flex-col gap-2"
          >
            <div className="flex justify-between gap-2">
              <span>{label}</span>
              <span className="text-muted-foreground tabular-nums">
                {won} of {total} won
              </span>
            </div>
            <Progress
              aria-label={label}
              value={(total / sources[0]!.total) * 100}
            />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
