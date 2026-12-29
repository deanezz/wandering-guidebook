import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import { getPaddleEnvironment } from './paddle-env';
import { canReadPremium, hasMemberAccess, subscriptionGivesAccess } from './membership';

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

// Published recommendation details are free during the beta for authenticated readers.
// Drafts remain owner-only and are never returned by the public recommendation query.
export async function mayReadPremium(_client: SupabaseClient<Database>, userId: string): Promise<boolean> {
  return canReadPremium({ authenticated: userId.trim().length > 0, owner: false, member: false });
}

// Paid web lookups (price comparison, live flight prices) are for paying members and the owner.
// Temporary free-access mode: authenticated users can use paid-search features without a subscription.
// Authentication middleware, per-user data policies and server-side provider secrets remain in force.
export async function mayUsePaidSearch(_client: SupabaseClient<Database>, userId: string): Promise<boolean> {
  return userId.trim().length > 0;
}
