import { describe, expect, it } from 'vitest';
import { trackingInputSchema } from '@/lib/flight-tracking.functions';

describe('FlightAware tracking input', () => {
  it('normalizes common flight number formats', () => {
    expect(trackingInputSchema.parse({ ident: 'lx 280', date: '2026-12-18' })).toEqual({ ident: 'LX280', date: '2026-12-18' });
    expect(trackingInputSchema.parse({ ident: 'BA-456', date: '2026-12-18' }).ident).toBe('BA456');
  });

  it('rejects malformed flight numbers and impossible calendar dates', () => {
    expect(trackingInputSchema.safeParse({ ident: 'not a flight', date: '2026-12-18' }).success).toBe(false);
    expect(trackingInputSchema.safeParse({ ident: 'LX280', date: '2026-02-31' }).success).toBe(false);
    expect(trackingInputSchema.safeParse({ ident: 'LX280', date: '18-12-2026' }).success).toBe(false);
  });
});
