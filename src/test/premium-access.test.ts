import { describe, expect, it } from 'vitest';
import { canReadPremium } from '@/lib/membership';

describe('Premium recommendations', () => {
  it('stay closed to a signed-in visitor who is neither a member nor the owner', () => {
    expect(canReadPremium({ owner: false, member: false })).toBe(false);
  });
  it('open for a current member and for the owner', () => {
    expect(canReadPremium({ owner: false, member: true })).toBe(true);
    expect(canReadPremium({ owner: true, member: false })).toBe(true);
  });
});
