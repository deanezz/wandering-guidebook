import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { canComparePrices } from './price-search';
import { PICK_KIND_KEYS, pickSchema, type Pick } from './picks';

const COLUMNS = 'id,kind,country,city,category,tags,name,area,summary,price,currency,price_estimated,rating,source,experience,provider,booking_url,details,published,is_free';
type Row = { id: string; kind: string; country: string; city: string; category: string; tags: string[]; name: string; area: string; summary: string; price: number | null; currency: string; price_estimated: boolean; rating: number | null; source: string; experience: string; provider: string; booking_url: string; details: unknown; published: boolean; is_free: boolean };
function toPick(row: Row): Pick {
  const details: Record<string, string> = {};
  if (row.details && typeof row.details === 'object') for (const [key, value] of Object.entries(row.details as Record<string, unknown>)) if (typeof value === 'string') details[key] = value;
  return { ...row, kind: PICK_KIND_KEYS.find((k) => k === row.kind) ?? 'stay', source: row.source === 'personal' ? 'personal' : 'researched', price: row.price === null ? null : Number(row.price), rating: row.rating === null ? null : Number(row.rating), details };
}

// Free preview: how many published recommendations exist per destination and group. Never names, prices or notes.
export const getPickCounts = createServerFn({ method: 'GET' }).handler(async () => {
  const { publicClient } = await import('./posts.server');
  const { data, error } = await publicClient().rpc('club_pick_counts');
  if (error) throw new Error('The recommendations could not be loaded. Please try again.');
  return (data ?? []).map((row) => ({ kind: row.kind, country: row.country, city: row.city, category: row.category, picks: Number(row.picks) }));
});

// Recommendations the owner marked as a free preview: readable by everyone.
export const listFreePicks = createServerFn({ method: 'GET' }).inputValidator(z.object({ kind: z.enum(PICK_KIND_KEYS) })).handler(async ({ data }) => {
  const { publicClient } = await import('./posts.server');
  const result = await publicClient().from('club_picks').select(COLUMNS).eq('kind', data.kind).eq('published', true).eq('is_free', true).order('city').limit(100);
  if (result.error) throw new Error('The recommendations could not be loaded. Please try again.');
  return (result.data ?? []).map(toPick);
});

export const listPicks = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).inputValidator(z.object({ kind: z.enum(PICK_KIND_KEYS) })).handler(async ({ context, data }) => {
  const { loadMembership } = await import('./membership.server');
  const [membership, role] = await Promise.all([loadMembership(context.supabase, context.userId), context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' })]);
  if (!canComparePrices({ member: membership.member, owner: role.data === true })) return { access: false as const, picks: [] as Pick[] };
  // Membership is verified above; only then are the published recommendations read with elevated access.
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const result = await supabaseAdmin.from('club_picks').select(COLUMNS).eq('kind', data.kind).eq('published', true).order('city').limit(400);
  if (result.error) throw new Error('The recommendations could not be loaded. Please try again.');
  return { access: true as const, picks: (result.data ?? []).map(toPick) };
});

export const listOwnPicks = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const role = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
  if (role.error || !role.data) return { allowed: false as const, picks: [] as Pick[] };
  const result = await context.supabase.from('club_picks').select(COLUMNS).eq('owner_id', context.userId).order('created_at', { ascending: false }).limit(500);
  if (result.error) throw new Error('Your recommendations could not be loaded.');
  return { allowed: true as const, picks: (result.data ?? []).map(toPick) };
});

export const savePick = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(pickSchema).handler(async ({ context, data }) => {
  const role = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
  if (role.error || !role.data) throw new Error('Only the club owner can add recommendations.');
  const { id, ...values } = data;
  const result = id
    ? await context.supabase.from('club_picks').update({ ...values, updated_at: new Date().toISOString() }).eq('id', id).eq('owner_id', context.userId).select('id').single()
    : await context.supabase.from('club_picks').insert({ ...values, owner_id: context.userId }).select('id').single();
  if (result.error) throw new Error('This recommendation could not be saved. Please try again.');
  return result.data;
});

export const removePick = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({ id: z.string().uuid() })).handler(async ({ context, data }) => {
  const role = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
  if (role.error || !role.data) throw new Error('Only the club owner can remove recommendations.');
  const { error } = await context.supabase.from('club_picks').delete().eq('id', data.id).eq('owner_id', context.userId);
  if (error) throw new Error('This recommendation could not be removed.');
  return { ok: true };
});
