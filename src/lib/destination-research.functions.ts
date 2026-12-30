import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import type { SupabaseClient } from '@supabase/supabase-js';

// Read only currently published research for one published destination.
// If migration 0017 has not yet been applied, return a deliberate unavailable state
// so destination pages remain usable and never pretend the research store is populated.
export const listDestinationResearch = createServerFn({ method: 'GET' })
  .inputValidator(z.object({ destinationId: z.string().uuid() }))
  .handler(async ({ data }) => {
    const { publicClient } = await import('./posts.server');
    const client = publicClient();
    // The destination-research tables are provisioned by Lovable migration 0017;
    // the checked-in generated Database type may predate that schema. Keep this
    // narrow server-only query typed against the generic Supabase client until
    // Lovable regenerates the database types.
    const researchClient = client as unknown as SupabaseClient;
    const destination = await client.from('destinations').select('country_id').eq('id', data.destinationId).eq('published', true).maybeSingle();
    if (destination.error) throw new Error('Destination research could not be loaded. Please try again.');
    if (!destination.data) return { available: true as const, entries: [] };
    const country = await client.from('club_countries').select('id').eq('id', destination.data.country_id).eq('published', true).maybeSingle();
    if (country.error) throw new Error('Destination research could not be loaded. Please try again.');
    if (!country.data) return { available: true as const, entries: [] };
    const result = await researchClient
      .from('destination_research_entries')
      .select('id,category,subtype,title,summary,details,area,price_min,price_max,currency,price_unit,price_context,confidence,checked_at,valid_until,sources:destination_research_sources(id,source_type,label,url,checked_at,note)')
      .eq('destination_id', data.destinationId)
      .eq('status', 'published')
      .order('category')
      .order('title');
    if (result.error) {
      if (result.error.code === '42P01' || result.error.code === 'PGRST205') {
        return { available: false as const, entries: [] };
      }
      throw new Error('Destination research could not be loaded. Please try again.');
    }
    const today = new Date().toISOString().slice(0, 10);
    const entries = (result.data ?? []).filter((entry) => !entry.valid_until || entry.valid_until >= today);
    return { available: true as const, entries };
  });
