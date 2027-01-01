import type { FunctionReturnType } from 'convex/server';
import { addMonths, format, startOfMonth, subMonths } from 'date-fns';

import type { api } from '@workspace/backend/_generated/api';
import { peopleSources } from '@workspace/crm/utils/people-data';

export type Opportunity = FunctionReturnType<typeof api.analytics.list>[number];

export const analyticsPeriods = [
  { value: '3', label: '3 Months' },
  { value: '6', label: '6 Months' },
  { value: '12', label: '12 Months' }
];

const day = 24 * 60 * 60 * 1000;

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

const average = (values: number[]) => (values.length ? sum(values) / values.length : undefined);

// With the Current Month
export function getPeriodStart(months: number, now = Date.now()) {
  return startOfMonth(subMonths(now, months - 1)).getTime();
}

// Empty Until There Is Enough Data
export function getAnalytics(opportunities: Opportunity[]) {
  const won = opportunities.filter(({ status }) => status === 'won');
  const lost = opportunities.filter(({ status }) => status === 'lost');
  const open = opportunities.filter(({ status }) => status !== 'won' && status !== 'lost');

  const values = (people: Opportunity[]) => people.flatMap(({ value }) => value ?? []);

  const winRate = won.length + lost.length ? won.length / (won.length + lost.length) : undefined;
  const cycle = average(won.flatMap(({ opened, closed }) => (closed ? Math.max(1, (closed - opened) / day) : [])));
  const size = average(values(won));

  return {
    open: open.length,
    won: won.length,
    lost: lost.length,
    value: sum(values(open)),
    winRate,
    cycle,
    velocity: winRate && cycle && size ? (open.length * winRate * size) / cycle : undefined // Value Won per Day
  };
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

// The Ones with Most First
export function getSources(opportunities: Opportunity[]) {
  return peopleSources
    .map(({ value, label }) => {
      const people = opportunities.filter(({ source = 'none' }) => source === value);
      return { label, total: people.length, won: people.filter(({ status }) => status === 'won').length };
    })
    .filter(({ total }) => total > 0)
    .sort((a, b) => b.total - a.total);
}
