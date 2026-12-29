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

// During the free beta, the owner explicitly publishes guide sections by
// publishing the post and listing their keys in premium_sections. Drafts and
// unlisted sections remain private; the private details table is never queried
// unless the parent post is published.
export const readPremiumGuide = createServerFn({ method: 'GET' }).inputValidator(z.object({ slug: z.string().max(250) })).handler(async ({ data }) => {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const post = await supabaseAdmin.from('travel_posts').select('id,premium_sections').eq('slug', data.slug).eq('status', 'published').maybeSingle();
  if (post.error) throw new Error('This guide could not be loaded.');
  if (!post.data || !post.data.premium_sections?.length) return { access: true as const, sections: [] };
  const details = await supabaseAdmin.from('travel_post_booking_details').select('sections').eq('post_id', post.data.id).maybeSingle();
  if (details.error) throw new Error('This guide could not be loaded.');
  if (!details.data) return { access: true as const, sections: [] };
  const allowed = new Set(post.data.premium_sections);
  const premium = readPremium(details.data.sections);
  return { access: true as const, sections: memberSections(premium).filter((section) => allowed.has(section.key)) };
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
