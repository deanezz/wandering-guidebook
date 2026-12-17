import { MEDIA_LINK_SECONDS } from './price-search';
import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { postSchema, mediaSchema, ownsMedia } from './post-schema';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import { filledSections, readPremium, sectionSource, GUIDE_SECTION_KEYS } from './guide-sections';

// Resolve destination labels separately instead of relying on nested PostgREST embeds.
async function withPlaceNames<T extends { destination_id: string | null; destination: string; country: string; region: string }>(client: SupabaseClient<Database>, posts: T[]) {
  const ids = [...new Set(posts.map(post => post.destination_id).filter((id): id is string => Boolean(id)))];
  if (!ids.length) return posts;
  const { data: places, error: placeError } = await client.from('destinations').select('id,name,country_id').in('id', ids);
  if (placeError) throw new Error('The destination details for the journal could not be loaded.');
  const countryIds = [...new Set((places ?? []).map(place => place.country_id))];
  const { data: countries, error: countryError } = countryIds.length
    ? await client.from('club_countries').select('id,name,continent').in('id', countryIds)
    : { data: [], error: null };
  if (countryError) throw new Error('The country details for the journal could not be loaded.');
  const countryById = new Map((countries ?? []).map(country => [country.id, country]));
  const placeById = new Map((places ?? []).map(place => [place.id, place]));
  return posts.map(post => {
    const place = post.destination_id ? placeById.get(post.destination_id) : undefined;
    const country = place ? countryById.get(place.country_id) : undefined;
    return place ? { ...post, destination: place.name, country: country?.name ?? post.country, region: country?.continent ?? post.region } : post;
  });
}
// A published guide needs its destination and country visible too, or readers could not reach its place.
async function showPlace(supabase: SupabaseClient<Database>, destinationId: string) {
  const place = await supabase.from('destinations').update({published:true}).eq('id',destinationId).select('country_id').maybeSingle();
  if(place.error) throw new Error('The destination of this story could not be published.');
  if(!place.data) return;
  const country = await supabase.from('club_countries').update({published:true,updated_at:new Date().toISOString()}).eq('id',place.data.country_id).eq('published',false);
  if(country.error) throw new Error('The country of this story could not be published.');
}
export const listPublished = createServerFn({method:'GET'}).handler(async () => {
  const { publicClient } = await import('./posts.server');
  const client = publicClient();
  const {data,error} = await client.from('travel_posts').select('id,slug,title,destination_id,destination,country,region,category,excerpt,cover_path,premium_sections,created_at').eq('status','published').order('created_at',{ascending:false}).limit(120);
  if(error) throw new Error('Your travel journal could not be loaded. Please try again.');
  const posts = await withPlaceNames(client, data ?? []);
  const paths = posts.map(p => p.cover_path).filter(Boolean);
  const signed = paths.length ? await client.storage.from('travel-media').createSignedUrls(paths,MEDIA_LINK_SECONDS) : null;
  const urls = new Map((signed?.data ?? []).map(p => [p.path,p.signedUrl]));
  return posts.map(p => ({...p,image:urls.get(p.cover_path) ?? ''}));
});
export const readPublished = createServerFn({method:'GET'}).inputValidator(z.object({slug:z.string().max(250)})).handler(async ({data:input}) => {
  const {publicClient} = await import('./posts.server');
  const client = publicClient();
  const {data,error} = await client.from('travel_posts').select('slug,title,destination_id,destination,country,region,category,excerpt,content,cover_path,media,premium_sections,created_at').eq('slug',input.slug).eq('status','published').maybeSingle();
  if(error) throw new Error('This travel story could not be loaded.');
  if(!data) return null;
  const [post] = await withPlaceNames(client, [data]);
  const cover = data.cover_path ? await client.storage.from('travel-media').createSignedUrl(data.cover_path,MEDIA_LINK_SECONDS) : null;
  const media = mediaSchema.array().parse(data.media ?? []);
  const mediaPaths = media.map(m => m.path);
  const signed = mediaPaths.length ? await client.storage.from('travel-media').createSignedUrls(mediaPaths,MEDIA_LINK_SECONDS) : null;
  return {...post,image:cover?.data?.signedUrl ?? '',media:media.map((m,i) => ({...m,url:signed?.data?.[i]?.signedUrl ?? ''}))};
});
export const listOwnPosts = createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async ({context}) => {
  const role = await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'admin'});
  if(role.error || !role.data) return {allowed:false as const,posts:[]};
  const {data,error} = await context.supabase.from('travel_posts').select('*').eq('owner_id',context.userId).order('title').limit(300);
  if(error) throw new Error('Your drafts could not be loaded.');
  const details = await context.supabase.from('travel_post_booking_details').select('post_id,sections').eq('owner_id',context.userId).limit(300);
  if(details.error) throw new Error('Your drafts could not be loaded.');
  const premium = new Map((details.data ?? []).map(d => [d.post_id,d.sections]));
  return {allowed:true as const,posts:(data ?? []).map(p => ({...p,media:mediaSchema.array().parse(p.media),premium:readPremium(premium.get(p.id))}))};
});
export const savePost = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(postSchema).handler(async ({context,data}) => {
  const role = await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'admin'});
  if(role.error || !role.data) throw new Error('Only the journal owner can publish.');
  if(!ownsMedia(context.userId,data)) throw new Error('Choose media uploaded to your own journal.');
  const {id,premium,...rest} = data;
  const sections = filledSections(premium);
  const values = {...rest,...(rest.destination_id ? {destination:'',country:''} : {}),kind:rest.category === 'Travel guides' ? 'guide' : 'story',premium_sections:sections,has_booking_details:sections.length > 0};
  const slug = `${data.title.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,100) || 'travel-story'}-${crypto.randomUUID().slice(0,8)}`;
  const result = id ? await context.supabase.from('travel_posts').update({...values,updated_at:new Date().toISOString()}).eq('id',id).eq('owner_id',context.userId).select('id,slug').single() : await context.supabase.from('travel_posts').insert({...values,owner_id:context.userId,slug}).select('id,slug').single();
  if(result.error) throw new Error('Your story could not be saved. Please try again.');
  // Premium sections live apart from the story so only the owner and paying members can read them.
  const stored = Object.fromEntries(GUIDE_SECTION_KEYS.filter(key => sections.includes(key)).map(key => [key,{text:premium[key].text,source:sectionSource(key,premium[key].source)}]));
  const saved = sections.length ? await context.supabase.from('travel_post_booking_details').upsert({post_id:result.data.id,owner_id:context.userId,sections:stored,updated_at:new Date().toISOString()}) : await context.supabase.from('travel_post_booking_details').delete().eq('post_id',result.data.id);
  if(saved.error) throw new Error('Your Premium sections could not be saved. Please try again.');
  if(data.status === 'published' && rest.destination_id) await showPlace(context.supabase,rest.destination_id);
  return result.data;
});
export const removePost = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({id:z.string().uuid()})).handler(async ({context,data}) => {
  const role = await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'admin'});
  if(role.error || !role.data) throw new Error('Only the journal owner can remove posts.');
  const {error} = await context.supabase.from('travel_posts').delete().eq('id',data.id).eq('owner_id',context.userId);
  if(error) throw new Error('This story could not be removed.');
  return {ok:true};
});
// Publish or unpublish one story straight from the list, without opening it.
export const setPostStatus = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({id:z.string().uuid(),status:z.enum(['draft','published'])})).handler(async ({context,data}) => {
  const role = await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'admin'});
  if(role.error || !role.data) throw new Error('Only the journal owner can publish.');
  const result = await context.supabase.from('travel_posts').update({status:data.status,updated_at:new Date().toISOString()}).eq('id',data.id).eq('owner_id',context.userId).select('id,destination_id').single();
  if(result.error) throw new Error('This story could not be updated. Please try again.');
  if(data.status === 'published' && result.data.destination_id) await showPlace(context.supabase,result.data.destination_id);
  return {id:result.data.id,status:data.status};
});
