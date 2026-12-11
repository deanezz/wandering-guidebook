export type PaddleEnv = 'sandbox' | 'live';
export const MEMBERSHIP_PRICES = ['membership_monthly', 'membership_lifetime'] as const;
export type MembershipPrice = (typeof MEMBERSHIP_PRICES)[number];
export function paymentsClientToken(): string {
  const token: unknown = import.meta.env['VITE_PAYMENTS_CLIENT_TOKEN'];
  return typeof token === 'string' ? token : '';
}
// The token is baked in at build time (test in preview, live when published), so the
// server and the browser always agree on the environment without trusting the client.
export function getPaddleEnvironment(): PaddleEnv {
  return paymentsClientToken().startsWith('test_') ? 'sandbox' : 'live';
}
