import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import { MEDIA_LINK_SECONDS } from './price-search';
import { PICK_KIND_KEYS, type Pick, type PickInput, type PickKind } from './picks';

type Client = SupabaseClient<Database>;
type Place = { name: string; slug: string; published: boolean; country: { name: string; slug: string; published: boolean } | null } | null;
type Shared = { id: string; destination_id: string | null; category: string; name: string; area: string; currency: string; price_estimated: boolean; source: string; booking_url: string; published: boolean; cover_image: string; verified_at: string | null; destination: Place };
type PlaceRow = Shared & { kind: string; tags: string[]; summary: string; price: number | null; rating: number | null; experience: string; provider: string; details: unknown; is_free: boolean; address: string; latitude: number | null; longitude: number | null; website: string };
type ActivityRow = Shared & { description: string; estimated_price: number | null; personal_rating: number | null; personal_experience: string; booking_provider: string; duration: string; advance_booking: string; pass_name: string; premium_only: boolean };

// Country and city names always come from the destination a recommendation is attached to.
const PLACE = 'destination:destinations(name,slug,published,country:club_countries(name,slug,published))';
const PLACE_COLUMNS: string = `id,kind,destination_id,category,tags,name,area,summary,price,currency,price_estimated,rating,source,experience,provider,booking_url,details,published,is_free,address,latitude,longitude,website,cover_image,verified_at,${PLACE}`;
const ACTIVITY_COLUMNS: string = `id,destination_id,category,name,area,description,estimated_price,currency,price_estimated,personal_rating,source,personal_experience,booking_provider,booking_url,duration,advance_booking,pass_name,published,premium_only,cover_image,verified_at,${PLACE}`;

// free: explicitly free preview rows; published: all published rows attached to published destinations/countries during beta; own: the owner's drafts too.
export type PickScope = { mode: 'free' } | { mode: 'published' } | { mode: 'own'; ownerId: string };

const number = (value: number | null) => (value === null ? null : Number(value));
function shared(row: Shared) {
  return { id: row.id, destination_id: row.destination_id ?? '', category: row.category, name: row.name, area: row.area, currency: row.currency, price_estimated: row.price_estimated, source: row.source === 'personal' ? 'personal' as const : 'researched' as const, booking_url: row.booking_url, published: row.published, cover_image: row.cover_image, verified_at: row.verified_at ?? '', city: row.destination?.name ?? '', country: row.destination?.country?.name ?? '', destination_slug: row.destination?.slug ?? '', country_slug: row.destination?.country?.slug ?? '', image: '' };
}
function fromPlace(row: PlaceRow): Pick {
  const details: Record<string, string> = {};
  if (row.details && typeof row.details === 'object') for (const [key, value] of Object.entries(row.details as Record<string, unknown>)) if (typeof value === 'string') details[key] = value;
  return { ...shared(row), kind: PICK_KIND_KEYS.find((k) => k === row.kind) ?? 'stay', tags: row.tags, summary: row.summary, price: number(row.price), rating: number(row.rating), experience: row.experience, provider: row.provider, details, is_free: row.is_free, address: row.address, latitude: number(row.latitude), longitude: number(row.longitude), website: row.website };
}
function fromActivity(row: ActivityRow): Pick {
  return { ...shared(row), kind: 'activity', tags: [], summary: row.description, price: number(row.estimated_price), rating: number(row.personal_rating), experience: row.personal_experience, provider: row.booking_provider, details: { duration: row.duration, advance_booking: row.advance_booking, pass_name: row.pass_name }, is_free: !row.premium_only, address: '', latitude: null, longitude: null, website: '' };
}
const visible = (row: Shared) => !!row.destination?.published && !!row.destination.country?.published;

async function places(client: Client, scope: PickScope, kind: PickKind | null, limit: number): Promise<Pick[]> {
  let query = client.from('club_picks').select(PLACE_COLUMNS).order('name').limit(limit);
  if (kind) query = query.eq('kind', kind);
  if (scope.mode === 'own') query = query.eq('owner_id', scope.ownerId); else query = query.eq('published', true);
  if (scope.mode === 'free') query = query.eq('is_free', true);
  const { data, error } = await query;
  if (error) throw new Error('The recommendations could not be loaded. Please try again.');
  const rows = (data ?? []) as unknown as PlaceRow[];
  return (scope.mode === 'own' ? rows : rows.filter(visible)).map(fromPlace);
}
async function activities(client: Client, scope: PickScope, limit: number): Promise<Pick[]> {
  let query = client.from('activities').select(ACTIVITY_COLUMNS).order('name').limit(limit);
  if (scope.mode === 'own') query = query.eq('owner_id', scope.ownerId); else query = query.eq('published', true);
  if (scope.mode === 'free') query = query.eq('premium_only', false);
  const { data, error } = await query;
  if (error) throw new Error('The recommendations could not be loaded. Please try again.');
  const rows = (data ?? []) as unknown as ActivityRow[];
  return (scope.mode === 'own' ? rows : rows.filter(visible)).map(fromActivity);
}

// Recommendations of one kind (or all of them), with their photos signed in one batch by the same client.
export async function loadPicks(client: Client, kind: PickKind | null, scope: PickScope, limit: number): Promise<Pick[]> {
  const picks = kind === 'activity' ? await activities(client, scope, limit) : kind ? await places(client, scope, kind, limit) : (await Promise.all([places(client, scope, null, limit), activities(client, scope, limit)])).flat();
  const paths = Array.from(new Set(picks.map((p) => p.cover_image).filter(Boolean)));
  if (!paths.length) return picks;
  const signed = await client.storage.from('travel-media').createSignedUrls(paths, MEDIA_LINK_SECONDS);
  const urls = new Map((signed.data ?? []).map((s) => [s.path, s.signedUrl]));
  return picks.map((p) => ({ ...p, image: urls.get(p.cover_image) ?? '' }));
}

// Activities live in their own table; every other kind is a place.
export async function storePick(client: Client, userId: string, data: PickInput) {
  const { id, kind } = data;
  const verified_at = data.verified_at || null;
  if (kind === 'activity') {
    const values = { destination_id: data.destination_id, name: data.name, description: data.summary, category: data.category, area: data.area, duration: data.details['duration'] ?? '', estimated_price: data.price, currency: data.currency, price_estimated: data.price_estimated, booking_provider: data.provider, booking_url: data.booking_url, advance_booking: data.details['advance_booking'] ?? '', pass_name: data.details['pass_name'] ?? '', personal_rating: data.rating, source: data.source, personal_experience: data.experience, cover_image: data.cover_image, premium_only: !data.is_free, verified_at, published: data.published };
    return id ? client.from('activities').update(values).eq('id', id).select('id').single() : client.from('activities').insert({ ...values, owner_id: userId }).select('id').single();
  }
  const values = { kind, destination_id: data.destination_id, category: data.category, tags: data.tags, name: data.name, area: data.area, summary: data.summary, price: data.price, currency: data.currency, price_estimated: data.price_estimated, rating: data.rating, source: data.source, experience: data.experience, provider: data.provider, booking_url: data.booking_url, details: data.details, published: data.published, is_free: data.is_free, address: data.address, latitude: data.latitude, longitude: data.longitude, website: data.website, cover_image: data.cover_image, verified_at };
  return id ? client.from('club_picks').update({ ...values, updated_at: new Date().toISOString() }).eq('id', id).eq('owner_id', userId).select('id').single() : client.from('club_picks').insert({ ...values, owner_id: userId }).select('id').single();
}
