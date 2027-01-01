import { describe, expect, it } from 'vitest';

import { getAnalytics, getSources } from '@workspace/backend/utils/metrics';

import { type Opportunity, getMonths } from '../utils/analytics-data';

const date = (month: number, day: number) => new Date(2027, month - 1, day, 12).getTime();

const create = (fields: Partial<Opportunity>) => ({ _id: 'person', status: 'interested', opened: date(3, 1), closed: undefined, value: undefined, source: undefined, ...fields }) as Opportunity;

const opportunities = [create({ value: 1000, source: 'referral' }), create({ status: 'meeting', opened: date(1, 31) }), create({ status: 'won', value: 2000, source: 'referral', opened: date(2, 1), closed: date(2, 21) }), create({ status: 'lost', value: 500, source: 'website', opened: date(2, 1), closed: date(3, 2) })];

describe('Analytics data', () => {
  it('obtains the metrics of the pipeline', () => {
    expect(getAnalytics(opportunities)).toEqual({ open: 2, won: 1, lost: 1, value: 1000, winRate: 0.5, cycle: 20, velocity: 100 });
  });

  it('leaves empty what has no data yet', () => {
    expect(getAnalytics([create({})])).toMatchObject({ value: 0, winRate: undefined, cycle: undefined, velocity: undefined });
  });

  it('groups by month and by source', () => {
    expect(getMonths(opportunities, 3, date(3, 31))).toEqual([
      { month: 'Jan', new: 1, won: 0 },
      { month: 'Feb', new: 2, won: 1 },
      { month: 'Mar', new: 1, won: 0 }
    ]);
    expect(getSources(opportunities)).toEqual([
      { source: 'referral', total: 2, won: 1 },
      { source: 'none', total: 1, won: 0 },
      { source: 'website', total: 1, won: 0 }
    ]);
  });
});
