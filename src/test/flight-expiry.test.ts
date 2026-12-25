import { describe, expect, it } from 'vitest';
import { isFlightOfferExpired } from '@/lib/flights';

describe('flight offer expiry', () => {
  const now = Date.parse('2026-12-25T12:00:00.000Z');
  it('keeps an offer whose expiry is still in the future', () => {
    expect(isFlightOfferExpired({ expiresAt: '2026-12-25T12:05:00.000Z' }, now)).toBe(false);
  });
  it('hides offers at or after their expiry time', () => {
    expect(isFlightOfferExpired({ expiresAt: '2026-12-25T12:00:00.000Z' }, now)).toBe(true);
    expect(isFlightOfferExpired({ expiresAt: '2026-12-25T11:59:00.000Z' }, now)).toBe(true);
  });
  it('fails closed when a supplied expiry cannot be parsed', () => {
    expect(isFlightOfferExpired({ expiresAt: 'not-a-date' }, now)).toBe(true);
  });
  it('does not invent an expiry for offers without one', () => {
    expect(isFlightOfferExpired({}, now)).toBe(false);
  });
});
