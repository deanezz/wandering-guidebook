import { describe, it, expect } from 'vitest';
import { confirmationState, formatMinor, nextOrderStatus, planName, readPlan, toMinor } from '@/lib/orders';

describe('Membership orders', () => {
  it('marks an order paid only from a completed payment notification, and failed from a failed one', () => {
    expect(nextOrderStatus(null, 'completed')).toBe('paid');
    expect(nextOrderStatus('pending', 'completed')).toBe('paid');
    expect(nextOrderStatus(null, 'payment_failed')).toBe('failed');
  });
  it('never turns a paid or refunded order back into failed, and lets a retried payment succeed', () => {
    expect(nextOrderStatus('paid', 'payment_failed')).toBe('paid');
    expect(nextOrderStatus('refunded', 'payment_failed')).toBe('refunded');
    expect(nextOrderStatus('refunded', 'completed')).toBe('refunded');
    expect(nextOrderStatus('failed', 'completed')).toBe('paid');
  });
  it('confirms a payment only once its order is recorded as paid', () => {
    expect(confirmationState(null)).toBe('waiting');
    expect(confirmationState({ status: 'pending' })).toBe('waiting');
    expect(confirmationState({ status: 'paid' })).toBe('confirmed');
    expect(confirmationState({ status: 'failed' })).toBe('failed');
    expect(confirmationState({ status: 'refunded' })).toBe('refunded');
    expect(confirmationState({ status: 'cancelled' })).toBe('failed');
  });
  it('shows amounts exactly as charged, and nothing when the amount is unknown', () => {
    expect(formatMinor(999, 'EUR')).toBe('€9.99');
    expect(formatMinor(4999, 'EUR')).toBe('€49.99');
    expect(formatMinor(1500, 'JPY')).toBe('JP¥1,500');
    expect(formatMinor(null, 'EUR')).toBe('—');
    expect(toMinor('1229')).toBe(1229);
    expect(toMinor('12.5')).toBeNull();
    expect(toMinor(undefined)).toBeNull();
  });
  it('offers only the monthly and lifetime plans', () => {
    expect(readPlan('monthly')).toBe('monthly');
    expect(readPlan('lifetime')).toBe('lifetime');
    expect(readPlan('annual')).toBeUndefined();
    expect(planName('membership_lifetime')).toBe('Premium · Lifetime');
  });
});
