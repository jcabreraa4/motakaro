import { useState } from 'react';

import { type OptionalRestArgsOrSkip, useQuery } from 'convex/react';
import type { FunctionArgs, FunctionReference, FunctionReturnType } from 'convex/server';
import { endOfMonth, endOfWeek, startOfMonth, startOfWeek } from 'date-fns';

import type { MeetingData } from '@workspace/meetings/utils/meeting-data';

export interface MeetingsCalendar<T extends MeetingData> {
  month: Date;
  onMonthChange: (month: Date) => void;
  meetings: T[];
}

// Only the Meetings of the Month That the Calendar Shows
export function useCalendar<Query extends FunctionReference<'query'>>(query: Query, args: Omit<FunctionArgs<Query>, 'range'> | 'skip') {
  const [month, setMonth] = useState(() => startOfMonth(new Date()));

  const range = { from: startOfWeek(month).getTime(), to: endOfWeek(endOfMonth(month)).getTime() };
  const meetings = useQuery(query, ...([args === 'skip' ? args : { ...args, range }] as OptionalRestArgsOrSkip<Query>));

  return { month, onMonthChange: setMonth, meetings: (meetings ?? []) as NonNullable<FunctionReturnType<Query>> };
}
