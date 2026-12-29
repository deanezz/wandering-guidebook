export type PaddleEnv = 'sandbox' | 'live';
export const MEMBERSHIP_PRICES = ['membership_monthly', 'membership_lifetime'] as const;
export type MembershipPrice = (typeof MEMBERSHIP_PRICES)[number];

export function paymentsClientToken(): string {
  const token: unknown = import.meta.env['VITE_PAYMENTS_CLIENT_TOKEN'];
  return typeof token === 'string' ? token : '';
}

// Fail closed: a missing or malformed build token must never silently select live payments.
export function resolvePaddleEnvironment(token: unknown): PaddleEnv {
  if (typeof token !== 'string') throw new Error('Payment environment is not configured.');
  if (token.startsWith('test_')) return 'sandbox';
  if (token.startsWith('live_')) return 'live';
  throw new Error('Payment environment is not configured. Set a valid Paddle client token.');
}

// The same build-time token is used on server and browser, never a client-supplied request value.
export function getPaddleEnvironment(): PaddleEnv {
  return resolvePaddleEnvironment(paymentsClientToken());
}
