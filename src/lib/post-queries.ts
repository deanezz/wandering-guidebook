import { queryOptions } from '@tanstack/react-query';
import { listPublished, readPublished, listOwnPosts } from './posts.functions';
export const publishedOptions = () => queryOptions({queryKey:['published-posts'],queryFn:() => listPublished(),staleTime:60000});
export const storyOptions = (slug:string) => queryOptions({queryKey:['published-post',slug],queryFn:() => readPublished({data:{slug}}),staleTime:60000});
export const ownOptions = () => queryOptions({queryKey:['own-posts'],queryFn:() => listOwnPosts(),staleTime:30000});
