import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { PICK_KIND_KEYS, type PickKind } from './picks';

export const SAVED_TYPES = ['destination', 'place', 'activity'] as const;
export type SavedType = (typeof SAVED_TYPES)[number];
type PlaceRef = { name: string; slug: string; published: boolean; country: { name: string; slug: string; published: boolean } | null } | null;

// What the signed-in person has saved. Row-level rules limit every read and write to their own rows.
export const listSaved = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data, error } = await context.supabase.from('saved_items').select('item_type,item_id').order('created_at', { ascending: false }).limit(1000);
  if (error) throw new Error('Your saved places could not be loaded.');
  return data ?? [];
});

export const toggleSaved = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({ item_type: z.enum(SAVED_TYPES), item_id: z.string().uuid(), saved: z.boolean() })).handler(async ({ context, data }) => {
  const { error } = data.saved
    ? await context.supabase.from('saved_items').upsert({ user_id: context.userId, item_type: data.item_type, item_id: data.item_id }, { onConflict: 'user_id,item_type,item_id', ignoreDuplicates: true })
    : await context.supabase.from('saved_items').delete().eq('user_id', context.userId).eq('item_type', data.item_type).eq('item_id', data.item_id);
  if (error) throw new Error('This could not be saved. Please try again.');
  return { saved: data.saved };
});

// The Saved page: names and links of saved destinations and recommendations the person may currently see.
export const listSavedDetails = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const saved = await context.supabase.from('saved_items').select('item_type,item_id').order('created_at', { ascending: false }).limit(1000);
  if (saved.error) throw new Error('Your saved places could not be loaded.');
  const ids = (type: SavedType) => (saved.data ?? []).filter((s) => s.item_type === type).map((s) => s.item_id);
  const [destinationIds, placeIds, activityIds] = [ids('destination'), ids('place'), ids('activity')];
  // Saved recommendation IDs are caller-owned; elevated reads return published rows only.
  // Drafts and recommendations attached to unpublished destinations remain private.
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const reader = supabaseAdmin;
  const place = 'destination:destinations(name,slug,published,country:club_countries(name,slug,published))';
  const [destinations, places, activities] = await Promise.all([
    destinationIds.length ? context.supabase.from('destinations').select('id,name,slug,country:club_countries(name,slug,published)').in('id', destinationIds).eq('published', true) : null,
    placeIds.length ? reader.from('club_picks').select(`id,kind,name,${place}`).in('id', placeIds).eq('published', true) : null,
    activityIds.length ? reader.from('activities').select(`id,name,${place}`).in('id', activityIds).eq('published', true) : null,
  ]);
  if (destinations?.error || places?.error || activities?.error) throw new Error('Your saved places could not be loaded.');
  const item = (type: SavedType, kind: PickKind, row: { id: string; name: string; destination: PlaceRef }) => ({ type, kind, id: row.id, name: row.name, city: row.destination?.name ?? '', destination: row.destination?.slug ?? '', country: row.destination?.country?.slug ?? '' });
  return {
    destinations: ((destinations?.data ?? []) as unknown as { id: string; name: string; slug: string; country: { name: string; slug: string; published: boolean } | null }[]).filter((d) => d.country?.published).map((d) => ({ id: d.id, name: d.name, slug: d.slug, country: d.country?.slug ?? '', countryName: d.country?.name ?? '' })).filter((d) => d.country),
    recommendations: [
      ...((places?.data ?? []) as unknown as { id: string; kind: string; name: string; destination: PlaceRef }[]).filter((p) => p.destination?.published && p.destination.country?.published).map((p) => item('place', PICK_KIND_KEYS.find((k) => k === p.kind) ?? 'stay', p)),
      ...((activities?.data ?? []) as unknown as { id: string; name: string; destination: PlaceRef }[]).filter((a) => a.destination?.published && a.destination.country?.published).map((a) => item('activity', 'activity', a)),
    ],
  };
});
