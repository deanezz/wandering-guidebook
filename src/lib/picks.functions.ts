import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { ownsCover } from './countries';
import { PICK_KIND_KEYS, pickSchema, type Pick } from './picks';

// Free preview: how many published recommendations exist per destination and group. Never names, prices or notes.
export const getPickCounts = createServerFn({ method: 'GET' }).handler(async () => {
  const { publicClient } = await import('./posts.server');
  const { data, error } = await publicClient().rpc('club_pick_counts');
  if (error) throw new Error('The recommendations could not be loaded. Please try again.');
  return (data ?? []).map((row) => ({ kind: row.kind, country: row.country, city: row.city, category: row.category, picks: Number(row.picks) }));
});

// During the free beta, every published recommendation is readable by everyone.
export const listFreePicks = createServerFn({ method: 'GET' }).inputValidator(z.object({ kind: z.enum(PICK_KIND_KEYS) })).handler(async ({ data }) => {
  const [{ publicClient }, { loadPicks }] = await Promise.all([import('./posts.server'), import('./picks.server')]);
  return loadPicks(publicClient(), data.kind, { mode: 'published' }, 1000);
});

export const listPicks = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).inputValidator(z.object({ kind: z.enum(PICK_KIND_KEYS) })).handler(async ({ context, data }) => {
  const [{ mayReadPremium }, { loadPicks }] = await Promise.all([import('./membership.server'), import('./picks.server')]);
  if (!(await mayReadPremium(context.supabase, context.userId))) return { access: false as const, picks: [] as Pick[] };
  // Membership is verified above; only then are the published recommendations read with elevated access.
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  return { access: true as const, picks: await loadPicks(supabaseAdmin, data.kind, { mode: 'published' }, 1000) };
});

export const listOwnPicks = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const role = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
  if (role.error || !role.data) return { allowed: false as const, picks: [] as Pick[] };
  const { loadPicks } = await import('./picks.server');
  return { allowed: true as const, picks: await loadPicks(context.supabase, null, { mode: 'own', ownerId: context.userId }, 1000) };
});

export const savePick = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(pickSchema).handler(async ({ context, data }) => {
  const role = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
  if (role.error || !role.data) throw new Error('Only the club owner can add recommendations.');
  if (!ownsCover(context.userId, data.cover_image)) throw new Error('Choose a photo uploaded to your own account.');
  const { storePick } = await import('./picks.server');
  const result = await storePick(context.supabase, context.userId, data);
  if (result.error) throw new Error('This recommendation could not be saved. Please try again.');
  return result.data;
});

export const removePick = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({ id: z.string().uuid(), kind: z.enum(PICK_KIND_KEYS) })).handler(async ({ context, data }) => {
  const role = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
  if (role.error || !role.data) throw new Error('Only the club owner can remove recommendations.');
  const { error } = data.kind === 'activity'
    ? await context.supabase.from('activities').delete().eq('id', data.id)
    : await context.supabase.from('club_picks').delete().eq('id', data.id).eq('owner_id', context.userId);
  // A recommendation used in an itinerary is only unlinked from it, never blocks removal.
  if (error) throw new Error('This recommendation could not be removed.');
  return { ok: true };
});
