import { describe, expect, it } from 'vitest';
import { cleanFlights } from '@/lib/flights';

describe('direct-only flight results', () => {
  it('keeps only offers explicitly confirmed as nonstop', () => {
    const offers = cleanFlights([
      { airline: 'Known direct', price: 100, currency: 'EUR', stops: 0 },
      { airline: 'Known connection', price: 80, currency: 'EUR', stops: 1 },
      { airline: 'Unknown routing', price: 90, currency: 'EUR' },
      { airline: 'Invalid stops', price: 70, currency: 'EUR', stops: -1 },
    ], { directOnly: true });

    expect(offers.map((offer) => offer.airline)).toEqual(['Known direct']);
  });

  it('continues to show all valid routing types when direct-only is off', () => {
    const offers = cleanFlights([
      { airline: 'Known direct', price: 100, currency: 'EUR', stops: 0 },
      { airline: 'Known connection', price: 80, currency: 'EUR', stops: 1 },
      { airline: 'Unknown routing', price: 90, currency: 'EUR' },
    ], { directOnly: false });

    expect(offers.map((offer) => offer.airline)).toEqual(['Known connection', 'Unknown routing', 'Known direct']);
  });
});
