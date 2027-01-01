import type { getSources } from '@workspace/backend/utils/metrics';
import { peopleSources } from '@workspace/crm/utils/people-data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@workspace/ui/components/card';
import { Progress } from '@workspace/ui/components/progress';

const getLabel = (source: string) => peopleSources.find(({ value }) => value === source)?.label;

export function AnalyticsSources({ sources }: { sources: ReturnType<typeof getSources> }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Sources</CardTitle>
        <CardDescription>Where opportunities come from</CardDescription>
      </CardHeader>
      <CardContent className="gap-5">
        {sources.map(({ source, total, won }) => (
          <div
            key={source}
            className="flex flex-col gap-2"
          >
            <div className="flex justify-between gap-2">
              <span>{getLabel(source)}</span>
              <span className="text-muted-foreground tabular-nums">
                {won} of {total} won
              </span>
            </div>
            <Progress
              aria-label={getLabel(source)}
              value={(total / sources[0]!.total) * 100}
            />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
