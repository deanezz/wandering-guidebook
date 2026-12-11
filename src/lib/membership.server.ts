import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import { getPaddleEnvironment } from './paddle-env';
import { hasMemberAccess, subscriptionGivesAccess } from './membership';
import { canComparePrices } from './price-search';

// Reads the signed-in reader's own membership rows (RLS limits them to that reader).
export async function loadMembership(client: SupabaseClient<Database>, userId: string) {
  const environment = getPaddleEnvironment();
  const [subs, lifetime] = await Promise.all([
    client.from('subscriptions').select('paddle_subscription_id,paddle_customer_id,status,current_period_end,cancel_at_period_end').eq('user_id', userId).eq('environment', environment).order('created_at', { ascending: false }).limit(10),
    client.from('lifetime_memberships').select('paddle_customer_id').eq('user_id', userId).eq('environment', environment).limit(1),
  ]);
  if (subs.error || lifetime.error) throw new Error('Your membership could not be checked. Please try again.');
  const now = new Date();
  const subscriptions = subs.data ?? [];
  const hasLifetime = (lifetime.data ?? []).length > 0;
  const current = subscriptions.find((sub) => subscriptionGivesAccess(sub, now)) ?? null;
  return {
    environment,
    member: hasMemberAccess({ lifetime: hasLifetime, subscriptions }, now),
    lifetime: hasLifetime,
    current,
    customerId: current?.paddle_customer_id ?? subscriptions[0]?.paddle_customer_id ?? lifetime.data?.[0]?.paddle_customer_id ?? '',
  };
}

// Paid web lookups (price comparison, live flight prices) are for paying members and the owner.
export async function mayUsePaidSearch(client: SupabaseClient<Database>, userId: string): Promise<boolean> {
  const [membership, role] = await Promise.all([loadMembership(client, userId), client.rpc('has_role', { _user_id: userId, _role: 'admin' })]);
  return canComparePrices({ member: membership.member, owner: role.data === true });
}
