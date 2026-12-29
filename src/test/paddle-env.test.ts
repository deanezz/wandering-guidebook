import { describe, expect, it } from 'vitest';
import { resolvePaddleEnvironment } from '@/lib/paddle-env';

// Regression coverage for fail-closed Paddle environment selection.
describe('Paddle environment selection', () => {
  it('selects sandbox only for an explicit test client token', () => {
    expect(resolvePaddleEnvironment('test_abc123')).toBe('sandbox');
  });

  it('selects live only for an explicit live client token', () => {
    expect(resolvePaddleEnvironment('live_abc123')).toBe('live');
  });

  it.each([undefined, null, '', 'abc123', 'sandbox_abc123', 123])(
    'rejects a missing or malformed client token: %s',
    (token) => {
      expect(() => resolvePaddleEnvironment(token)).toThrow('Payment environment is not configured.');
    },
  );
});
