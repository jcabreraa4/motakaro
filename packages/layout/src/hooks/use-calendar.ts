import { useState } from 'react';

import { type OptionalRestArgsOrSkip, useQuery } from 'convex/react';
import type { FunctionArgs, FunctionReference, FunctionReturnType } from 'convex/server';
import { endOfMonth, endOfWeek, startOfMonth, startOfWeek } from 'date-fns';

export interface MonthCalendar<T> {
  month: Date;
  onMonthChange: (month: Date) => void;
  records: T[];
}

// Only the Records of the Month That the Calendar Shows
export function useCalendar<Query extends FunctionReference<'query'>>(query: Query, args: Omit<FunctionArgs<Query>, 'range'> | 'skip') {
  const [month, setMonth] = useState(() => startOfMonth(new Date()));

  const range = { from: startOfWeek(month).getTime(), to: endOfWeek(endOfMonth(month)).getTime() };
  const records = useQuery(query, ...([args === 'skip' ? args : { ...args, range }] as OptionalRestArgsOrSkip<Query>));

  return { month, onMonthChange: setMonth, records: (records ?? []) as NonNullable<FunctionReturnType<Query>> };
}
