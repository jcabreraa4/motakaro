import { CalendarDaysIcon, LayoutGridIcon } from 'lucide-react';

import { Button } from '@workspace/ui/components/button';

interface PostsViewProps {
  isCalendar: boolean;
  onViewChange: (view: string) => void;
}

// Moves Between the Grid and the Calendar
export function PostsView({ isCalendar, onViewChange }: PostsViewProps) {
  const Icon = isCalendar ? LayoutGridIcon : CalendarDaysIcon;

  return (
    <Button
      variant="outline"
      onClick={() => onViewChange(isCalendar ? '' : 'calendar')}
    >
      <Icon />
      {isCalendar ? 'Grid' : 'Calendar'}
    </Button>
  );
}
