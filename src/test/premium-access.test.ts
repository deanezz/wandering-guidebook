import { describe, expect, it } from 'vitest';
import { canReadPremium } from '@/lib/membership';

describe('published recommendation access during the free beta', () => {
  it('allows every authenticated traveller without requiring a paid membership', () => {
    expect(canReadPremium({ authenticated: true, owner: false, member: false })).toBe(true);
    expect(canReadPremium({ authenticated: true, owner: false, member: true })).toBe(true);
  });
  it('keeps anonymous readers out of the signed-in full-recommendation function', () => {
    expect(canReadPremium({ authenticated: false, owner: false, member: false })).toBe(false);
  });
  it('continues to allow the owner', () => {
    expect(canReadPremium({ authenticated: false, owner: true, member: false })).toBe(true);
  });
});
