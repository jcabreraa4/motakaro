import { Card, CardContent } from '@workspace/ui/components/card';
import { DatesCalendar } from '@workspace/ui/components/custom/dates-calendar';

interface MeetingsCalendarProps {
  dates: Date[];
  selected?: Date;
  onSelect: (date?: Date) => void;
}

export function MeetingsCalendar(props: MeetingsCalendarProps) {
  return (
    <Card size="sm">
      <CardContent>
        <DatesCalendar {...props} />
      </CardContent>
    </Card>
  );
}
