import type { FunctionReturnType } from 'convex/server';
import { addMonths, format, startOfMonth, subMonths } from 'date-fns';

import type { api } from '@workspace/backend/_generated/api';

export type Opportunity = FunctionReturnType<typeof api.analytics.list>[number];

export const analyticsPeriods = [
  { value: '3', label: '3 Months' },
  { value: '6', label: '6 Months' },
  { value: '12', label: '12 Months' }
];

// With the Current Month
export function getPeriodStart(months: number, now = Date.now()) {
  return startOfMonth(subMonths(now, months - 1)).getTime();
}

export function getMonths(opportunities: Opportunity[], months: number, now = Date.now()) {
  return Array.from({ length: months }, (_, index) => {
    const start = addMonths(getPeriodStart(months, now), index);
    const end = addMonths(start, 1);
    const isInside = (date?: number) => date !== undefined && date >= start.getTime() && date < end.getTime();

    return {
      month: format(start, 'MMM'),
      new: opportunities.filter(({ opened }) => isInside(opened)).length,
      won: opportunities.filter(({ status, closed }) => status === 'won' && isInside(closed)).length
    };
  });
}
