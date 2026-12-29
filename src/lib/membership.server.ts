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

// Published recommendation details are free during the beta for any authenticated reader.
// This function is only called behind requireSupabaseAuth; drafts remain owner-only.
export async function mayReadPremium(_client: SupabaseClient<Database>, userId: string): Promise<boolean> {
  return userId.trim().length > 0 && canReadPremium({ authenticated: true, owner: false, member: false });
}

// Paid web lookups are free during beta for authenticated travellers; provider secrets stay server-side.
export async function mayUsePaidSearch(_client: SupabaseClient<Database>, userId: string): Promise<boolean> {
  return userId.trim().length > 0;
}
