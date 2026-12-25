import { Calendar } from '@workspace/ui/components/calendar';
import { Card, CardContent } from '@workspace/ui/components/card';

interface MeetingsCalendarProps {
  dates: Date[];
  selected?: Date;
  onSelect: (date?: Date) => void;
}

export function MeetingsCalendar({ dates, selected, onSelect }: MeetingsCalendarProps) {
  return (
    <Card size="sm">
      <CardContent>
        <Calendar
          mode="single"
          selected={selected}
          onSelect={onSelect}
          modifiers={{ booked: dates }}
          modifiersClassNames={{
            // Dot on the Days With Meetings
            booked: 'after:pointer-events-none after:absolute after:bottom-1 after:left-1/2 after:z-20 after:size-1.5 after:-translate-x-1/2 after:rounded-full after:bg-motakaro'
          }}
          className="p-0 [--cell-size:--spacing(10)]"
        />
      </CardContent>
    </Card>
  );
}
