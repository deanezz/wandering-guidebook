import { z } from 'zod';
export const mediaSchema = z.object({ path: z.string().max(500), type: z.enum(['image','video']), caption: z.string().max(500) });
export const postSchema = z.object({ id: z.string().uuid().optional(), title: z.string().trim().min(1,'Add a title.').max(200), destination: z.string().trim().max(100), region: z.string().max(80), category: z.enum(['Personal stories','Travel guides','Travel tips']), excerpt: z.string().max(600), content: z.string().max(100000), cover_path: z.string().max(500), media: z.array(mediaSchema).max(30), booking_details: z.string().max(20000).default(''), status: z.enum(['draft','published']) });
export type PostInput = z.infer<typeof postSchema>;
export function ownsMedia(userId: string, post: Pick<PostInput,'cover_path'|'media'>) { return (!post.cover_path || post.cover_path.startsWith(`${userId}/`)) && post.media.every(item => item.path.startsWith(`${userId}/`)); }
