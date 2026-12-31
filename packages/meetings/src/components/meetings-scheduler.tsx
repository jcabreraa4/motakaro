import { useEffect, useState } from 'react';

import { endOfMonth, format, isSameDay, startOfMonth } from 'date-fns';

import { showConvexError } from '@workspace/sentry/utils/show-error';
import { Button } from '@workspace/ui/components/button';
import { Calendar } from '@workspace/ui/components/calendar';
import { Spinner } from '@workspace/ui/components/spinner';

export type LoadSlots = (range: { start: number; end: number }) => Promise<number[]>;

interface MeetingsSchedulerProps {
  loadSlots: LoadSlots;
  value?: number;
  onValueChange: (start?: number) => void;
}

export function MeetingsScheduler({ loadSlots, value, onValueChange }: MeetingsSchedulerProps) {
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const [selected, setSelected] = useState<Date>();
  const [months, setMonths] = useState<Record<number, number[]>>({});

  const key = month.getTime();
  const slots = months[key];

  useEffect(() => {
    if (slots) return;
    let isActive = true;
    loadSlots({ start: Math.max(key, Date.now()), end: endOfMonth(key).getTime() })
      .catch((error) => {
        showConvexError(error);
        return [];
      })
      .then((slots) => isActive && setMonths((months) => ({ ...months, [key]: slots })));
    return () => {
      isActive = false;
    };
  }, [key, slots, loadSlots]);

  // First Free Day
  const day = selected ?? (slots?.[0] ? new Date(slots[0]) : undefined);
  const times = day && slots?.filter((slot) => isSameDay(new Date(slot), day));

  function handleMonth(month: Date) {
    setMonth(startOfMonth(month));
    setSelected(undefined);
    onValueChange(undefined);
  }

  function handleDay(day: Date) {
    setSelected(day);
    onValueChange(undefined);
  }

  return (
    <div className="flex flex-col gap-5 md:flex-row">
      <Calendar
        required
        mode="single"
        month={month}
        onMonthChange={handleMonth}
        startMonth={new Date()}
        selected={day}
        onSelect={handleDay}
        disabled={(date) => !slots?.some((slot) => isSameDay(new Date(slot), date))}
        showOutsideDays={false}
        className="mx-auto rounded-md border [--cell-size:--spacing(10)] md:mx-0"
      />
      <section className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="truncate text-sm font-medium">{day ? format(day, 'EEEE, MMMM d') : 'Available Times'}</h3>
          <span className="truncate text-xs text-muted-foreground">{Intl.DateTimeFormat().resolvedOptions().timeZone}</span>
        </div>
        {!slots ? (
          <div className="flex h-40 items-center justify-center">
            <Spinner className="size-6" />
          </div>
        ) : !times?.length ? (
          <p className="flex h-40 items-center justify-center text-sm text-muted-foreground">No times available this month.</p>
        ) : (
          <div className="grid max-h-70 grid-cols-3 gap-2 overflow-y-auto p-px">
            {times.map((time) => (
              <Button
                key={time}
                type="button" // Inside a Form
                variant={time === value ? 'default' : 'outline'}
                aria-pressed={time === value}
                onClick={() => onValueChange(time)}
              >
                {format(new Date(time), 'HH:mm')}
              </Button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
