import { Calendar } from '@workspace/ui/components/calendar';
import { cn } from '@workspace/ui/lib/utils';

interface DatesCalendarProps {
  dates: Date[];
  month: Date;
  onMonthChange: (month: Date) => void;
  selected?: Date;
  onSelect: (date?: Date) => void;
  className?: string;
}

export function DatesCalendar({ dates, month, onMonthChange, selected, onSelect, className }: DatesCalendarProps) {
  return (
    <Calendar
      mode="single"
      month={month}
      onMonthChange={onMonthChange}
      selected={selected}
      onSelect={onSelect}
      modifiers={{ booked: dates }}
      modifiersClassNames={{
        // Dot on the Booked Days
        booked: 'after:pointer-events-none after:absolute after:bottom-1 after:left-1/2 after:z-20 after:size-1.5 after:-translate-x-1/2 after:rounded-full after:bg-motakaro'
      }}
      className={cn('p-0 [--cell-size:--spacing(10)]', className)}
    />
  );
}
