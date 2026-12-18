import { describe, expect, it } from 'vitest';
import { walletBookingSchema, WALLET_LIMITS } from '@/lib/travel-wallet';

describe('private travel wallet', () => {
  it('accepts a well-formed booking record without assuming it is provider-confirmed', () => {
    const booking = walletBookingSchema.parse({ type: 'Flight', title: 'Zurich to Lisbon', provider: 'Example Air', reference: 'ABC123', startDate: '2027-04-02', endDate: '', location: 'Zurich Airport', notes: 'Seat 12A' });
    expect(booking.title).toBe('Zurich to Lisbon');
    expect(booking.reference).toBe('ABC123');
  });

  it('rejects empty titles and overlong personal notes', () => {
    expect(walletBookingSchema.safeParse({ type: 'Hotel', title: '', provider: '', reference: '', startDate: '', endDate: '', location: '', notes: '' }).success).toBe(false);
    expect(walletBookingSchema.safeParse({ type: 'Hotel', title: 'Stay', provider: '', reference: '', startDate: '', endDate: '', location: '', notes: 'x'.repeat(1001) }).success).toBe(false);
  });

  it('keeps document limits explicit', () => {
    expect(WALLET_LIMITS).toEqual({ fileBytes: 4 * 1024 * 1024, documents: 12 });
  });
});
