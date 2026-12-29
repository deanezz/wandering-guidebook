import { describe, expect, it } from 'vitest';
import { summarizeTripBudget } from '@/lib/trip-budget';

describe('summarizeTripBudget', () => {
  it('totals entered expenses and divides the total between travellers', () => {
    expect(summarizeTripBudget([{ amount: 40 }, { amount: 25.5 }], '100', '2')).toEqual({ total: 65.5, perPerson: 32.75, limit: 100, remaining: 34.5, isOverBudget: false, progress: 65.5 });
  });
  it('marks an exceeded limit and caps the progress bar at 100 percent', () => {
    const result = summarizeTripBudget([{ amount: 125 }], 100, 1);
    expect(result.remaining).toBe(-25);
    expect(result.isOverBudget).toBe(true);
    expect(result.progress).toBe(100);
  });
  it('handles missing limits and invalid traveller counts safely', () => {
    expect(summarizeTripBudget([], '', 'not-a-number')).toEqual({ total: 0, perPerson: 0, limit: null, remaining: null, isOverBudget: false, progress: 0 });
  });
  it('ignores invalid and non-positive expense values', () => {
    expect(summarizeTripBudget([{ amount: 12 }, { amount: -5 }, { amount: Number.NaN }], 0, 0).total).toBe(12);
  });
});
