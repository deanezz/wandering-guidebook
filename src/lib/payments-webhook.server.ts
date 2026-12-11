import { z } from 'zod';
import { supabaseAdmin } from '@/integrations/supabase/client.server';
import { verifyWebhook, getPaddleClient, EventName } from '@/lib/paddle.server';
import type { PaddleEnv } from '@/lib/paddle-env';

// Public endpoint: every request is trusted only after its payment-provider signature verifies.
const userIdOf = (customData: unknown) => {
  const parsed = z.object({ userId: z.string().uuid() }).safeParse(customData);
  return parsed.success ? parsed.data.userId : null;
};

export async function handlePaymentEvent(request: Request, env: PaddleEnv) {
  const event = await verifyWebhook(request, env);
  switch (event.eventType) {
    case EventName.SubscriptionCreated: {
      const d = event.data;
      const userId = userIdOf(d.customData);
      const item = d.items[0];
      const priceId = item?.price?.importMeta?.externalId;
      const productId = item?.product?.importMeta?.externalId;
      if (!userId || !priceId || !productId) { console.warn('Skipping subscription without reader or catalog ids', d.id); return; }
      const { error } = await supabaseAdmin.from('subscriptions').upsert({
        user_id: userId, paddle_subscription_id: d.id, paddle_customer_id: d.customerId, product_id: productId, price_id: priceId,
        status: d.status, current_period_start: d.currentBillingPeriod?.startsAt ?? null, current_period_end: d.currentBillingPeriod?.endsAt ?? null,
        environment: env, updated_at: new Date().toISOString(),
      }, { onConflict: 'paddle_subscription_id' });
      if (error) throw new Error(`Saving subscription failed: ${error.message}`);
      return;
    }
    case EventName.SubscriptionUpdated: {
      const d = event.data;
      const { error } = await supabaseAdmin.from('subscriptions').update({
        status: d.status,
        ...(d.currentBillingPeriod ? { current_period_start: d.currentBillingPeriod.startsAt, current_period_end: d.currentBillingPeriod.endsAt } : {}),
        cancel_at_period_end: d.scheduledChange?.action === 'cancel', updated_at: new Date().toISOString(),
      }).eq('paddle_subscription_id', d.id).eq('environment', env);
      if (error) throw new Error(`Updating subscription failed: ${error.message}`);
      return;
    }
    case EventName.SubscriptionCanceled: {
      // The paid-until date is kept, so a cancelled member keeps access to the end of the paid month.
      const { error } = await supabaseAdmin.from('subscriptions').update({ status: 'canceled', updated_at: new Date().toISOString() }).eq('paddle_subscription_id', event.data.id).eq('environment', env);
      if (error) throw new Error(`Cancelling subscription failed: ${error.message}`);
      return;
    }
    case EventName.TransactionCompleted: {
      const d = event.data;
      if (!d.items.some((item) => item.price?.importMeta?.externalId === 'membership_lifetime')) return;
      const userId = userIdOf(d.customData);
      if (!userId) { console.warn('Lifetime purchase without reader id', d.id); return; }
      const { error } = await supabaseAdmin.from('lifetime_memberships').upsert({ user_id: userId, paddle_transaction_id: d.id, paddle_customer_id: d.customerId ?? '', environment: env }, { onConflict: 'paddle_transaction_id' });
      if (error) throw new Error(`Saving lifetime membership failed: ${error.message}`);
      // Lifetime replaces monthly: stop any running monthly plan right away so it never bills again.
      const running = await supabaseAdmin.from('subscriptions').select('paddle_subscription_id').eq('user_id', userId).eq('environment', env).in('status', ['active', 'trialing', 'past_due']).limit(10);
      for (const sub of running.data ?? []) {
        try { await getPaddleClient(env).subscriptions.cancel(sub.paddle_subscription_id, { effectiveFrom: 'immediately' }); }
        catch (e) { console.error('Could not stop monthly plan after lifetime purchase', sub.paddle_subscription_id, e); }
      }
      return;
    }
    default:
      return;
  }
}

