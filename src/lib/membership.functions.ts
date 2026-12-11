import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { MEMBERSHIP_PRICES, getPaddleEnvironment } from './paddle-env';

export const getMembership = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { loadMembership } = await import('./membership.server');
  const m = await loadMembership(context.supabase, context.userId);
  return {
    member: m.member,
    lifetime: m.lifetime,
    monthly: m.current ? { status: m.current.status, periodEnd: m.current.current_period_end, ending: m.current.cancel_at_period_end || m.current.status === 'canceled' } : null,
  };
});

export const readBookingDetails = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).inputValidator(z.object({ slug: z.string().max(250) })).handler(async ({ context, data }) => {
  const post = await context.supabase.from('travel_posts').select('id,status,has_booking_details').eq('slug', data.slug).maybeSingle();
  if (post.error) throw new Error('Booking details could not be loaded.');
  if (!post.data || !post.data.has_booking_details) return { access: false as const };
  // The journal owner reads their own details directly.
  const own = await context.supabase.from('travel_post_booking_details').select('details').eq('post_id', post.data.id).maybeSingle();
  if (own.data) return { access: true as const, details: own.data.details };
  if (post.data.status !== 'published') return { access: false as const };
  const { loadMembership } = await import('./membership.server');
  const membership = await loadMembership(context.supabase, context.userId);
  if (!membership.member) return { access: false as const };
  // Membership is verified above; only then read the members-only text with elevated access.
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const details = await supabaseAdmin.from('travel_post_booking_details').select('details').eq('post_id', post.data.id).maybeSingle();
  if (details.error) throw new Error('Booking details could not be loaded.');
  return { access: true as const, details: details.data?.details ?? '' };
});

export const resolveMembershipPrice = createServerFn({ method: 'GET' }).inputValidator(z.object({ priceId: z.enum(MEMBERSHIP_PRICES) })).handler(async ({ data }) => {
  const { gatewayFetch } = await import('./paddle.server');
  const response = await gatewayFetch(getPaddleEnvironment(), `/prices?external_id=${encodeURIComponent(data.priceId)}`);
  if (!response.ok) { console.error(`Price lookup failed [${response.status}]: ${await response.text()}`); throw new Error('Checkout is unavailable right now. Please try again.'); }
  const result = (await response.json()) as { data?: { id: string }[] };
  const id = result.data?.[0]?.id;
  if (!id) throw new Error('Checkout is unavailable right now. Please try again.');
  return id;
});

export const openMembershipPortal = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { loadMembership } = await import('./membership.server');
  const m = await loadMembership(context.supabase, context.userId);
  if (!m.customerId) return { url: '' };
  const { getPaddleClient } = await import('./paddle.server');
  try {
    const session = await getPaddleClient(m.environment).customerPortalSessions.create(m.customerId, m.current ? [m.current.paddle_subscription_id] : []);
    return { url: session.urls.general.overview };
  } catch (error) { console.error('Portal session failed', error); return { url: '' }; }
});
