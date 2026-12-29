import { z } from 'zod';
import { supabaseAdmin } from '@/integrations/supabase/client.server';
import { verifyWebhook, getPaddleClient, EventName } from '@/lib/paddle.server';
import { MEMBERSHIP_PRICES, type PaddleEnv } from '@/lib/paddle-env';
import { nextOrderStatus, readOrderStatus, toMinor } from '@/lib/orders';

// Public endpoint: every request is trusted only after its payment-provider signature verifies.
const userIdOf = (customData: unknown) => {
  const parsed = z.object({ userId: z.string().uuid() }).safeParse(customData);
  return parsed.success ? parsed.data.userId : null;
};

type PaymentData = { id: string; customerId: string | null; subscriptionId: string | null; customData: unknown; currencyCode: string; invoiceNumber: string | null; billedAt: string | null; items: { price?: { importMeta?: { externalId?: string | null } | null } | null }[]; details: { totals: { subtotal: string; tax: string; discount: string; total: string } | null } | null };

// Keeps the order record for a membership payment in step with verified payment notifications.
// Returns the buyer, or null when the payment is not a membership or cannot be linked to an account.
async function recordOrder(d: PaymentData, env: PaddleEnv, event: 'completed' | 'payment_failed') {
  const plan = d.items.map((item) => item.price?.importMeta?.externalId).find((id) => MEMBERSHIP_PRICES.some((price) => price === id));
  if (!plan) return null;
  let userId = userIdOf(d.customData);
  if (!userId && d.subscriptionId) userId = (await supabaseAdmin.from('subscriptions').select('user_id').eq('paddle_subscription_id', d.subscriptionId).eq('environment', env).maybeSingle()).data?.user_id ?? null;
  if (!userId) { console.warn('Membership payment without reader id', d.id); return null; }
  const existing = await supabaseAdmin.from('orders').select('status').eq('paddle_transaction_id', d.id).eq('environment', env).maybeSingle();
  if (existing.error) throw new Error(`Reading order failed: ${existing.error.message}`);
  const status = nextOrderStatus(existing.data ? readOrderStatus(existing.data.status) : null, event);
  const totals = d.details?.totals;
  const { error } = await supabaseAdmin.from('orders').upsert({
    user_id: userId, kind: 'membership', plan, status, currency: d.currencyCode, environment: env,
    subtotal_minor: toMinor(totals?.subtotal), tax_minor: toMinor(totals?.tax), discount_minor: toMinor(totals?.discount), total_minor: toMinor(totals?.total),
    invoice_number: d.invoiceNumber ?? '', paddle_transaction_id: d.id, paddle_customer_id: d.customerId ?? '',
    ...(status === 'paid' ? { paid_at: d.billedAt ?? new Date().toISOString() } : {}),
  }, { onConflict: 'paddle_transaction_id' });
  if (error) throw new Error(`Saving order failed: ${error.message}`);
  return userId;
}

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
      const userId = await recordOrder(d, env, 'completed');
      if (!userId || !d.items.some((item) => item.price?.importMeta?.externalId === 'membership_lifetime')) return;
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
    case EventName.TransactionPaymentFailed:
      await recordOrder(event.data, env, 'payment_failed');
      return;
    default:
      return;
  }
}

