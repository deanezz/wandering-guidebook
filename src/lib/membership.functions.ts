import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { MEMBERSHIP_PRICES } from './paddle-env';
import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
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

// Premium guide text is returned only to the owner and current members, and only for a published guide.
export const readPremiumGuide = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).inputValidator(z.object({ slug: z.string().max(250) })).handler(async ({ context, data }) => {
  const { mayReadPremium } = await import('./membership.server');
  if (!(await mayReadPremium(context.supabase, context.userId))) return { access: false as const };
  // Access is verified above; only then is the members-only text read with elevated access.
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const post = await supabaseAdmin.from('travel_posts').select('id,status,premium_sections').eq('slug', data.slug).eq('status', 'published').maybeSingle();
  if (post.error) throw new Error('This guide could not be loaded.');
  if (!post.data || post.data.premium_sections.length === 0) return { access: true as const, sections: [] };
  const details = await supabaseAdmin.from('travel_post_booking_details').select('sections').eq('post_id', post.data.id).maybeSingle();
  if (details.error) throw new Error('This guide could not be loaded.');
  return { access: true as const, sections: details.data ? toSections(details.data) : [] };
});

export const resolveMembershipPrice = createServerFn({ method: 'GET' }).inputValidator(z.object({ priceId: z.enum(MEMBERSHIP_PRICES) })).handler(async () => {
  throw new Error('Elsewhere is free. New memberships and subscription checkouts are no longer available.');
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
