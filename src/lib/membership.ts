import type { SubscriptionState } from './orders';

// A monthly plan gives access while it is current, and after cancelling until the paid period ends.
export function subscriptionGivesAccess(sub: SubscriptionState, now: Date): boolean {
  if (sub.status === 'active' || sub.status === 'trialing') return !sub.current_period_end || Date.parse(sub.current_period_end) > now.getTime();
  if (sub.status === 'past_due') return !!sub.current_period_end && Date.parse(sub.current_period_end) > now.getTime();
  if (sub.status === 'canceled') return !!sub.current_period_end && Date.parse(sub.current_period_end) > now.getTime();
  return false;
}
// Published recommendations are free during the beta; anonymous and signed-in readers may access public rows.
// Private drafts use separate owner-only server checks.
export function canReadPremium(reader: { authenticated: boolean; owner: boolean; member: boolean }): boolean {
  return reader.authenticated || reader.owner || reader.member;
}
export function hasMemberAccess(input: { lifetime: boolean; subscriptions: SubscriptionState[] }, now: Date): boolean {
  return input.lifetime || input.subscriptions.some((sub) => subscriptionGivesAccess(sub, now));
}
