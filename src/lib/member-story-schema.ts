import { z } from 'zod';
import { mediaSchema, ownsMedia } from './post-schema';

/**
 * Narrow input contract for community members.
 *
 * This is deliberately separate from the editorial post schema: member input
 * cannot contain Premium guide text, a guide category, a moderation decision,
 * an owner ID, or an editorial kind. The current database only supports draft
 * and published, so this helper permits drafts only until a reviewed database
 * migration adds a moderation queue.
 */
export const memberStorySchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(1, 'Add a title.').max(200),
  destination_id: z.string().uuid().nullable().default(null),
  destination: z.string().trim().max(100),
  country: z.string().trim().max(80),
  region: z.string().max(80),
  category: z.enum(['Personal stories', 'Travel tips']),
  excerpt: z.string().max(600),
  content: z.string().max(100000),
  cover_path: z.string().max(500),
  media: z.array(mediaSchema).max(30),
  status: z.literal('draft'),
}).strict();

export type MemberStoryInput = z.infer<typeof memberStorySchema>;

/** Values safe to pass to the current travel_posts table after ownership checks. */
export function memberStoryValues(ownerId: string, input: MemberStoryInput) {
  if (!ownsMedia(ownerId, input)) {
    throw new Error('Choose media uploaded to your own journal.');
  }
  const { id: _id, status: _status, ...story } = input;
  return {
    ...story,
    ...(story.destination_id ? { destination: '', country: '' } : {}),
    owner_id: ownerId,
    kind: 'story' as const,
    status: 'draft' as const,
    premium_sections: [] as string[],
    has_booking_details: false,
  };
}
