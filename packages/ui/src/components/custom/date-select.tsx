import { useState } from 'react';

import { format, parseISO } from 'date-fns';
import { CalendarIcon, XIcon } from 'lucide-react';

import { Button } from '@workspace/ui/components/button';
import { Calendar } from '@workspace/ui/components/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@workspace/ui/components/popover';
import { cn } from '@workspace/ui/lib/utils';

interface DateSelectProps {
  id?: string;
  value: string; // Day Like 2026-12-31
  onValueChange: (value: string) => void;
  className?: string;
}

export function DateSelect({ id, value, onValueChange, className }: DateSelectProps) {
  const [open, setOpen] = useState(false);

  const date = value ? parseISO(value) : undefined;

  function handleSelect(date?: Date) {
    onValueChange(date ? format(date, 'yyyy-MM-dd') : '');
    setOpen(false);
  }

  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
    >
      <PopoverTrigger asChild>
        <Button
          id={id}
          variant="outline"
          className={cn('w-full justify-start font-normal', !date && 'text-muted-foreground', className)}
        >
          <CalendarIcon />
          {date ? format(date, 'MMM dd, yyyy') : 'Select Date'}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-fit gap-2 p-3"
      >
        <Calendar
          mode="single"
          defaultMonth={date}
          selected={date}
          onSelect={handleSelect}
          className="p-0"
        />
        {date && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleSelect()}
          >
            <XIcon />
            Clear Date
          </Button>
        )}
      </PopoverContent>
    </Popover>
  );
}
