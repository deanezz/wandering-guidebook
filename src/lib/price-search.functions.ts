import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { canComparePrices, priceSearchSchema, stayDatesProblem, type PriceSource } from './price-search';

type Auth = { supabase: Parameters<typeof import('./membership.server').loadMembership>[0]; userId: string };
async function mayCompare(context: Auth): Promise<boolean> {
  const { loadMembership } = await import('./membership.server');
  const [membership, role] = await Promise.all([loadMembership(context.supabase, context.userId), context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' })]);
  return canComparePrices({ member: membership.member, owner: role.data === true });
}

export const getPriceAccess = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => ({ allowed: await mayCompare(context) }));

export const comparePrices = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator((d) => priceSearchSchema.parse(d))
  .handler(async ({ context, data }): Promise<{ allowed: boolean; error: string; sources: PriceSource[] }> => {
    // The search costs money to run, so membership is checked on the server before anything is looked up.
    if (!(await mayCompare(context))) return { allowed: false, error: '', sources: [] };
    if (data.kind === 'stays') { const problem = stayDatesProblem(data, new Date()); if (problem) return { allowed: true, error: problem, sources: [] }; }
    const { searchStays, searchTickets } = await import('./price-search.server');
    try { return { allowed: true, error: '', sources: data.kind === 'stays' ? await searchStays(data) : await searchTickets(data) }; }
    catch (error) { console.error('Price comparison failed', error); return { allowed: true, error: 'The search could not be run right now. Please try again in a moment.', sources: [] }; }
  });
