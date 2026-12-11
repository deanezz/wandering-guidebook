import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { postSchema, mediaSchema, ownsMedia } from './post-schema';

export const listPublished = createServerFn({method:'GET'}).handler(async () => {
  const { publicClient } = await import('./posts.server');
  const client = publicClient();
  const {data,error} = await client.from('travel_posts').select('id,slug,title,destination,region,category,excerpt,cover_path,created_at').eq('status','published').order('created_at',{ascending:false}).limit(48);
  if(error) throw new Error('Your travel journal could not be loaded. Please try again.');
  const paths = (data ?? []).map(p => p.cover_path).filter(Boolean);
  const signed = paths.length ? await client.storage.from('travel-media').createSignedUrls(paths,3600) : null;
  const urls = new Map((signed?.data ?? []).map(p => [p.path,p.signedUrl]));
  return (data ?? []).map(p => ({...p,image:urls.get(p.cover_path) ?? ''}));
});
export const readPublished = createServerFn({method:'GET'}).inputValidator(z.object({slug:z.string().max(250)})).handler(async ({data:input}) => {
  const {publicClient} = await import('./posts.server');
  const client = publicClient();
  const {data,error} = await client.from('travel_posts').select('slug,title,destination,region,category,excerpt,content,cover_path,media,has_booking_details,created_at').eq('slug',input.slug).eq('status','published').maybeSingle();
  if(error) throw new Error('This travel story could not be loaded.');
  if(!data) return null;
  const cover = data.cover_path ? await client.storage.from('travel-media').createSignedUrl(data.cover_path,3600) : null;
  const media = mediaSchema.array().parse(data.media);
  const signed = await client.storage.from('travel-media').createSignedUrls(media.map(m => m.path),3600);
  return {...data,image:cover?.data?.signedUrl ?? '',media:media.map((m,i) => ({...m,url:signed.data?.[i]?.signedUrl ?? ''}))};
});
export const listOwnPosts = createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async ({context}) => {
  const role = await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'admin'});
  if(role.error || !role.data) return {allowed:false as const,posts:[]};
  const {data,error} = await context.supabase.from('travel_posts').select('*').eq('owner_id',context.userId).order('created_at',{ascending:false}).limit(100);
  if(error) throw new Error('Your drafts could not be loaded.');
  const details = await context.supabase.from('travel_post_booking_details').select('post_id,details').eq('owner_id',context.userId).limit(100);
  if(details.error) throw new Error('Your drafts could not be loaded.');
  const booking = new Map((details.data ?? []).map(d => [d.post_id,d.details]));
  return {allowed:true as const,posts:(data ?? []).map(p => ({...p,media:mediaSchema.array().parse(p.media),booking_details:booking.get(p.id) ?? ''}))};
});
export const savePost = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(postSchema).handler(async ({context,data}) => {
  const role = await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'admin'});
  if(role.error || !role.data) throw new Error('Only the journal owner can publish.');
  if(!ownsMedia(context.userId,data)) throw new Error('Choose media uploaded to your own journal.');
  const {id,booking_details,...rest} = data;
  const hasBooking = booking_details.trim().length > 0;
  const values = {...rest,has_booking_details:hasBooking};
  const slug = `${data.title.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,100) || 'travel-story'}-${crypto.randomUUID().slice(0,8)}`;
  const result = id ? await context.supabase.from('travel_posts').update({...values,updated_at:new Date().toISOString()}).eq('id',id).eq('owner_id',context.userId).select('id,slug').single() : await context.supabase.from('travel_posts').insert({...values,owner_id:context.userId,slug}).select('id,slug').single();
  if(result.error) throw new Error('Your story could not be saved. Please try again.');
  // Booking details live apart from the story so only the owner and paying members can read them.
  const saved = hasBooking ? await context.supabase.from('travel_post_booking_details').upsert({post_id:result.data.id,owner_id:context.userId,details:booking_details,updated_at:new Date().toISOString()}) : await context.supabase.from('travel_post_booking_details').delete().eq('post_id',result.data.id);
  if(saved.error) throw new Error('Your booking details could not be saved. Please try again.');
  return result.data;
});
export const removePost = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({id:z.string().uuid()})).handler(async ({context,data}) => {
  const role = await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'admin'});
  if(role.error || !role.data) throw new Error('Only the journal owner can remove posts.');
  const {error} = await context.supabase.from('travel_posts').delete().eq('id',data.id).eq('owner_id',context.userId);
  if(error) throw new Error('This story could not be removed.');
  return {ok:true};
});
