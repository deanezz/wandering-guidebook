export type SubscriptionState = { status: string; current_period_end: string | null };
// A monthly plan gives access while it is current, and after cancelling until the paid period ends.
export function subscriptionGivesAccess(sub: SubscriptionState, now: Date): boolean {
  const paidAhead = sub.current_period_end ? new Date(sub.current_period_end).getTime() > now.getTime() : null;
  if (sub.status === 'active' || sub.status === 'trialing' || sub.status === 'past_due') return paidAhead !== false;
  if (sub.status === 'canceled') return paidAhead === true;
  return false;
}
// Published recommendations are free during the beta; anonymous and signed-in readers may access public rows.
// This helper remains for legacy authenticated recommendation callers; private drafts use separate owner checks.
export function canReadPremium(reader: { authenticated: boolean; owner: boolean; member: boolean }): boolean {
  return reader.authenticated || reader.owner || reader.member;
}
// Lifetime buyers always have access; monthly members while their plan gives access.
export function hasMemberAccess(input: { lifetime: boolean; subscriptions: SubscriptionState[] }, now: Date): boolean {
  return input.lifetime || input.subscriptions.some((sub) => subscriptionGivesAccess(sub, now));
}
