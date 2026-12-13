import type { MembershipPrice } from './paddle-env';

// Membership plans as the checkout presents them; the amounts charged always come from the payment provider.
export const PLANS = {
  monthly: { priceId: 'membership_monthly', name: 'Premium · Monthly', listPrice: '€9.99', cadence: 'a month', terms: ['Renews every month until you cancel.', 'Cancel any time; you keep access until the end of the paid month.'] },
  lifetime: { priceId: 'membership_lifetime', name: 'Premium · Lifetime', listPrice: '€49.99', cadence: 'once', terms: ['One payment, nothing to renew.', 'If you have a monthly plan, it stops automatically right away.'] },
} as const satisfies Record<string, { priceId: MembershipPrice; name: string; listPrice: string; cadence: string; terms: readonly string[] }>;
export type PlanKey = keyof typeof PLANS;
export const PLAN_KEYS = Object.keys(PLANS) as PlanKey[];
export const readPlan = (value: unknown): PlanKey | undefined => PLAN_KEYS.find((key) => key === value);
export const planName = (priceId: string) => PLAN_KEYS.map((key) => PLANS[key]).find((plan) => plan.priceId === priceId)?.name ?? 'Membership';

// Refund wording is written by the owner; nothing is shown until it exists.
export const REFUND_TERMS = '';

export const ORDER_STATUSES = ['pending', 'paid', 'failed', 'refunded', 'cancelled'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];
export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = { pending: 'Pending', paid: 'Paid', failed: 'Failed', refunded: 'Refunded', cancelled: 'Cancelled' };
export const readOrderStatus = (value: unknown): OrderStatus => ORDER_STATUSES.find((status) => status === value) ?? 'pending';

// Only a verified payment notification moves an order. A paid or refunded order never falls back to failed
// (a card can be declined once before the same payment succeeds).
export function nextOrderStatus(current: OrderStatus | null, event: 'completed' | 'payment_failed'): OrderStatus {
  if (event === 'completed') return current === 'refunded' ? 'refunded' : 'paid';
  return current === 'paid' || current === 'refunded' ? current : 'failed';
}

// What the confirmation page may say: a payment is confirmed only once its order is recorded as paid.
export function confirmationState(order: { status: OrderStatus } | null): 'confirmed' | 'failed' | 'refunded' | 'waiting' {
  if (order?.status === 'paid') return 'confirmed';
  if (order?.status === 'failed' || order?.status === 'cancelled') return 'failed';
  if (order?.status === 'refunded') return 'refunded';
  return 'waiting';
}

const ZERO_DECIMAL = new Set(['JPY', 'KRW', 'VND']);
// Payment amounts arrive in the currency's smallest unit (cents for euros).
export function toMinor(value: unknown): number | null {
  const amount = typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : typeof value === 'number' ? value : NaN;
  return Number.isSafeInteger(amount) && amount >= 0 ? amount : null;
}
export function formatMoney(amount: number, currency: string): string {
  try { return new Intl.NumberFormat('en-GB', { style: 'currency', currency }).format(amount); }
  catch { return `${amount.toFixed(2)} ${currency}`; }
}
export function formatMinor(amount: number | null, currency: string): string {
  if (amount === null || !currency) return '—';
  return formatMoney(ZERO_DECIMAL.has(currency.toUpperCase()) ? amount : amount / 100, currency);
}
export const formatDay = (value: string | null) => (value ? new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '');
