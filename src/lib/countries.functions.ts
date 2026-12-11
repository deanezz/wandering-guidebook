import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { countrySchema, countrySlug } from './countries';

const COLUMNS = 'id,slug,name,continent,overview,best_time,cities,styles,published';

export const listCountries = createServerFn({ method: 'GET' }).handler(async () => {
  const { publicClient } = await import('./posts.server');
  const { data, error } = await publicClient().from('club_countries').select(COLUMNS).eq('published', true).order('name').limit(300);
  if (error) throw new Error('The destinations could not be loaded. Please try again.');
  return data ?? [];
});

export const listOwnCountries = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const role = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
  if (role.error || !role.data) return { allowed: false as const, countries: [] };
  const { data, error } = await context.supabase.from('club_countries').select(COLUMNS).order('name').limit(300);
  if (error) throw new Error('Your countries could not be loaded.');
  return { allowed: true as const, countries: data ?? [] };
});

export const saveCountry = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(countrySchema).handler(async ({ context, data }) => {
  const role = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
  if (role.error || !role.data) throw new Error('Only the club owner can edit countries.');
  const { id, ...values } = data;
  const slug = countrySlug(values.name);
  if (!slug) return { ok: false as const, error: 'Add the country name.' };
  const result = id
    ? await context.supabase.from('club_countries').update({ ...values, slug, updated_at: new Date().toISOString() }).eq('id', id).select('id').single()
    : await context.supabase.from('club_countries').insert({ ...values, slug }).select('id').single();
  if (result.error) return { ok: false as const, error: result.error.code === '23505' ? 'That country is already in your list.' : 'This country could not be saved. Please try again.' };
  return { ok: true as const, id: result.data.id };
});

export const removeCountry = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({ id: z.string().uuid() })).handler(async ({ context, data }) => {
  const role = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
  if (role.error || !role.data) throw new Error('Only the club owner can remove countries.');
  const { error } = await context.supabase.from('club_countries').delete().eq('id', data.id);
  if (error) throw new Error('This country could not be removed.');
  return { ok: true };
});
