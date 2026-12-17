import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { MEMBERSHIP_PRICES, getPaddleEnvironment } from './paddle-env';
import { memberSections, readPremium } from './guide-sections';

export const getMembership = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { loadMembership } = await import('./membership.server');
  const m = await loadMembership(context.supabase, context.userId);
  return {
    member: m.member,
    lifetime: m.lifetime,
    monthly: m.current ? { status: m.current.status, periodEnd: m.current.current_period_end, ending: m.current.cancel_at_period_end || m.current.status === 'canceled' } : null,
  };
});

const toSections = (row: { sections: unknown }) => memberSections(readPremium(row.sections));

export const readPremiumGuide = createServerFn({ method: 'GET' }).inputValidator(z.object({ slug: z.string().max(250) })).handler(async ({ data }) => {
  // This public reader uses the server-only admin client, but returns content only after
  // verifying the parent story is published. Drafts and unpublished owner content never leave the server.
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const post = await supabaseAdmin.from('travel_posts').select('id,status,premium_sections').eq('slug', data.slug).eq('status', 'published').maybeSingle();
  if (post.error) throw new Error('This guide could not be loaded.');
  if (!post.data || post.data.premium_sections.length === 0) return { access: false as const };
  const details = await supabaseAdmin.from('travel_post_booking_details').select('sections').eq('post_id', post.data.id).maybeSingle();
  if (details.error) throw new Error('This guide could not be loaded.');
  return { access: true as const, sections: details.data ? toSections(details.data) : [] };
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
