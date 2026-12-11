import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { getPaddleEnvironment } from './paddle-env';
import { planName, readOrderStatus } from './orders';

const ORDER_FIELDS = 'id,plan,status,currency,subtotal_minor,tax_minor,discount_minor,total_minor,invoice_number,paid_at,created_at';
type OrderRow = { id: string; plan: string; status: string; currency: string; subtotal_minor: number | null; tax_minor: number | null; discount_minor: number | null; total_minor: number | null; invoice_number: string; paid_at: string | null; created_at: string };
const toOrder = (row: OrderRow) => ({ id: row.id, plan: planName(row.plan), status: readOrderStatus(row.status), currency: row.currency, subtotal: row.subtotal_minor, tax: row.tax_minor, discount: row.discount_minor, total: row.total_minor, invoiceNumber: row.invoice_number, date: row.paid_at ?? row.created_at });

// Everything on My Account belongs to the signed-in person: row-level rules limit each read to their own rows.
export const getAccount = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { loadMembership } = await import('./membership.server');
  const [profile, orders, m] = await Promise.all([
    context.supabase.from('profiles').select('display_name').eq('id', context.userId).maybeSingle(),
    context.supabase.from('orders').select(ORDER_FIELDS).eq('user_id', context.userId).eq('environment', getPaddleEnvironment()).order('created_at', { ascending: false }).limit(50),
    loadMembership(context.supabase, context.userId),
  ]);
  if (profile.error || orders.error) throw new Error('Your account could not be loaded. Please try again.');
  return {
    displayName: profile.data?.display_name ?? '',
    orders: (orders.data ?? []).map(toOrder),
    hasPaymentAccount: m.customerId !== '',
    membership: { member: m.member, lifetime: m.lifetime, monthly: m.current ? { status: m.current.status, periodEnd: m.current.current_period_end, ending: m.current.cancel_at_period_end || m.current.status === 'canceled' } : null },
  };
});

export const saveProfile = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({ displayName: z.string().trim().max(80) })).handler(async ({ context, data }) => {
  const { error } = await context.supabase.from('profiles').upsert({ id: context.userId, display_name: data.displayName }, { onConflict: 'id' });
  if (error) throw new Error('Your details could not be saved. Please try again.');
  return { displayName: data.displayName };
});

// The confirmation page: the order for this payment, as recorded from the verified payment notification.
export const getOrderStatus = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).inputValidator(z.object({ txn: z.string().regex(/^txn_[a-z0-9]{1,60}$/).optional() })).handler(async ({ context, data }) => {
  const base = context.supabase.from('orders').select(ORDER_FIELDS).eq('user_id', context.userId).eq('environment', getPaddleEnvironment());
  const recent = new Date(Date.now() - 30 * 60 * 1000).toISOString();
  const found = await (data.txn ? base.eq('paddle_transaction_id', data.txn) : base.gte('created_at', recent)).order('created_at', { ascending: false }).limit(1).maybeSingle();
  if (found.error) throw new Error('Your order could not be checked. Please try again.');
  return { order: found.data ? toOrder(found.data) : null };
});

// A receipt link for one of the signed-in person's own paid orders, fetched fresh from the payment provider.
export const getReceipt = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({ orderId: z.string().uuid() })).handler(async ({ context, data }) => {
  const order = await context.supabase.from('orders').select('paddle_transaction_id,status').eq('id', data.orderId).eq('user_id', context.userId).eq('environment', getPaddleEnvironment()).maybeSingle();
  if (order.error || !order.data || !['paid', 'refunded'].includes(order.data.status)) return { url: '' };
  const { getPaddleClient } = await import('./paddle.server');
  try { return { url: (await getPaddleClient(getPaddleEnvironment()).transactions.getInvoicePDF(order.data.paddle_transaction_id)).url }; }
  catch (error) { console.error('Receipt lookup failed', error); return { url: '' }; }
});
