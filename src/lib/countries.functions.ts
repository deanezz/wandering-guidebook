import { MEDIA_LINK_SECONDS } from './price-search';
import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { countrySchema, countrySlug, destinationSchema, flagFromCode, ownsCover } from './countries';

const COUNTRY = 'id,slug,name,continent,overview,best_time,styles,published,country_code,flag,cover_image';
const DESTINATION = 'id,country_id,slug,name,destination_type,description,cover_image,best_time_to_visit,average_daily_budget,currency,published';
const BUCKET = 'travel-media';

// Published countries with their published destinations. Cover photos are signed in one batch.
export const listCountries = createServerFn({ method: 'GET' }).handler(async () => {
  const { publicClient } = await import('./posts.server');
  const client = publicClient();
  const [countries, destinations] = await Promise.all([
    client.from('club_countries').select(COUNTRY).eq('published', true).order('name').limit(300),
    client.from('destinations').select('country_id,slug,name,destination_type,cover_image').eq('published', true).order('name').limit(1000),
  ]);
  if (countries.error || destinations.error) throw new Error('The destinations could not be loaded. Please try again.');
  const paths = [...(countries.data ?? []).map((c) => c.cover_image), ...(destinations.data ?? []).map((d) => d.cover_image)].filter(Boolean);
  const signed = paths.length ? await client.storage.from(BUCKET).createSignedUrls(paths,MEDIA_LINK_SECONDS) : null;
  const urls = new Map((signed?.data ?? []).map((p) => [p.path, p.signedUrl]));
  return (countries.data ?? []).map(({ cover_image, ...country }) => ({
    ...country, image: urls.get(cover_image) ?? '',
    destinations: (destinations.data ?? []).filter((d) => d.country_id === country.id).map((d) => ({ slug: d.slug, name: d.name, destination_type: d.destination_type, image: urls.get(d.cover_image) ?? '' })),
  }));
});

// One published destination inside a published country, or null.
export const readDestination = createServerFn({ method: 'GET' }).inputValidator(z.object({ country: z.string().max(120), destination: z.string().max(120) })).handler(async ({ data }) => {
  const { publicClient } = await import('./posts.server');
  const client = publicClient();
  const country = await client.from('club_countries').select('id,slug,name,flag,continent').eq('slug', data.country).eq('published', true).maybeSingle();
  if (country.error) throw new Error('This destination could not be loaded. Please try again.');
  if (!country.data) return null;
  const found = await client.from('destinations').select(DESTINATION).eq('country_id', country.data.id).eq('slug', data.destination).eq('published', true).maybeSingle();
  if (found.error) throw new Error('This destination could not be loaded. Please try again.');
  if (!found.data) return null;
  const { cover_image, average_daily_budget, ...destination } = found.data;
  const [signed, plans] = await Promise.all([
    cover_image ? client.storage.from(BUCKET).createSignedUrl(cover_image,MEDIA_LINK_SECONDS) : null,
    // Itineraries marked as free; Premium ones are only released after a membership check.
    client.from('itineraries').select('id,title,description,duration_days,estimated_budget,currency').eq('destination_id', found.data.id).eq('published', true).eq('premium_only', false).order('duration_days').limit(50),
  ]);
  if (plans.error) throw new Error('This destination could not be loaded. Please try again.');
  return { itineraries: (plans.data ?? []).map((i) => ({ ...i, estimated_budget: i.estimated_budget === null ? null : Number(i.estimated_budget) })), country: { slug: country.data.slug, name: country.data.name, flag: country.data.flag, continent: country.data.continent }, destination: { ...destination, average_daily_budget: average_daily_budget === null ? null : Number(average_daily_budget), image: signed?.data?.signedUrl ?? '' } };
});

export const listOwnCountries = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const role = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
  if (role.error || !role.data) return { allowed: false as const, countries: [], destinations: [] };
  const [countries, destinations] = await Promise.all([
    context.supabase.from('club_countries').select(COUNTRY).order('name').limit(300),
    context.supabase.from('destinations').select(DESTINATION).order('name').limit(2000),
  ]);
  if (countries.error || destinations.error) throw new Error('Your countries could not be loaded.');
  return { allowed: true as const, countries: countries.data ?? [], destinations: (destinations.data ?? []).map((d) => ({ ...d, average_daily_budget: d.average_daily_budget === null ? null : Number(d.average_daily_budget) })) };
});

export const saveCountry = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(countrySchema).handler(async ({ context, data }) => {
  const role = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
  if (role.error || !role.data) throw new Error('Only the club owner can edit countries.');
  if (!ownsCover(context.userId, data.cover_image)) return { ok: false as const, error: 'Choose a cover photo uploaded to your own account.' };
  const { id, ...fields } = data;
  const slug = countrySlug(fields.name);
  if (!slug) return { ok: false as const, error: 'Add the country name.' };
  const values = { ...fields, slug, flag: flagFromCode(fields.country_code) };
  const result = id
    ? await context.supabase.from('club_countries').update({ ...values, updated_at: new Date().toISOString() }).eq('id', id).select('id').single()
    : await context.supabase.from('club_countries').insert(values).select('id').single();
  if (result.error) return { ok: false as const, error: result.error.code === '23505' ? 'That country, or its country code, is already in your list.' : 'This country could not be saved. Please try again.' };
  return { ok: true as const, id: result.data.id };
});

export const removeCountry = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({ id: z.string().uuid() })).handler(async ({ context, data }) => {
  const role = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
  if (role.error || !role.data) throw new Error('Only the club owner can remove countries.');
  const { error } = await context.supabase.from('club_countries').delete().eq('id', data.id);
  // A country that still has destinations is kept, so their content is never lost by accident.
  if (error) return { ok: false as const, error: error.code === '23503' ? 'This country still has destinations. Remove them first.' : 'This country could not be removed.' };
  return { ok: true as const };
});

export const saveDestination = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(destinationSchema).handler(async ({ context, data }) => {
  const role = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
  if (role.error || !role.data) throw new Error('Only the club owner can edit destinations.');
  if (!ownsCover(context.userId, data.cover_image)) return { ok: false as const, error: 'Choose a cover photo uploaded to your own account.' };
  const { id, ...fields } = data;
  const slug = countrySlug(fields.name);
  if (!slug) return { ok: false as const, error: 'Add the destination name.' };
  const result = id
    ? await context.supabase.from('destinations').update({ ...fields, slug }).eq('id', id).select('id').single()
    : await context.supabase.from('destinations').insert({ ...fields, slug }).select('id').single();
  if (result.error) return { ok: false as const, error: result.error.code === '23505' ? 'That destination is already in this country.' : 'This destination could not be saved. Please try again.' };
  return { ok: true as const, id: result.data.id };
});

export const removeDestination = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({ id: z.string().uuid() })).handler(async ({ context, data }) => {
  const role = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
  if (role.error || !role.data) throw new Error('Only the club owner can remove destinations.');
  const { error } = await context.supabase.from('destinations').delete().eq('id', data.id);
  if (error) return { ok: false as const, error: error.code === '23503' ? 'This destination still has content attached. Remove that first.' : 'This destination could not be removed.' };
  return { ok: true as const };
});
