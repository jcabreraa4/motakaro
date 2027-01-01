import type { Doc } from '../_generated/dataModel';

// Metrics of the Pipeline

export const quietDays = 14; // Without Movement

const day = 24 * 60 * 60 * 1000;

interface Opportunity extends Pick<Doc<'people'>, 'status' | 'value' | 'source'> {
  opened: number;
  closed?: number;
}

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

const average = (values: number[]) => (values.length ? sum(values) / values.length : undefined);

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

// The Ones with Most First
export function getSources(opportunities: Opportunity[]) {
  const sources = [...new Set(opportunities.map(({ source = 'none' }) => source))];
  return sources
    .map((source) => {
      const people = opportunities.filter((opportunity) => (opportunity.source ?? 'none') === source);
      return { source, total: people.length, won: people.filter(({ status }) => status === 'won').length };
    })
    .sort((a, b) => b.total - a.total);
}
