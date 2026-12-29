import { MEMBERSHIP_PRICES } from './paddle-env';
import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { memberSections, readPremium } from './guide-sections';

export const getMembership = createServerFn({ method: 'GET' }).middleware([]).handler(async () => {
  throw new Error('Membership status is not available during the free beta.');
});

const toSections = (row: { sections: unknown }) => memberSections(readPremium(row.sections));

// Only sections belonging to a published guide are returned. Drafts remain private.
export const readPremiumGuide = createServerFn({ method: 'GET' }).inputValidator(z.object({ slug: z.string().max(250) })).handler(async ({ data }) => {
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

export const openMembershipPortal = createServerFn({ method: 'POST' }).handler(async () => {
  return { url: '' };
});
