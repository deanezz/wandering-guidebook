import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { flightDatesProblem, flightSearchSchema, type FlightEstimates, type FlightSource } from './flights';

type FlightResult = { allowed: boolean; error: string; sources: FlightSource[]; estimates: FlightEstimates | null };

export const findFlights = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator((d) => flightSearchSchema.parse(d))
  .handler(async ({ context, data }): Promise<FlightResult> => {
    // Reading live prices costs money, so membership is checked on the server before anything is looked up.
    const { mayUsePaidSearch } = await import('./membership.server');
    if (!(await mayUsePaidSearch(context.supabase, context.userId))) return { allowed: false, error: '', sources: [], estimates: null };
    const problem = flightDatesProblem(data, new Date());
    if (problem) return { allowed: true, error: problem, sources: [], estimates: null };
    if (!process.env.DUFFEL_ACCESS_TOKEN) return { allowed: true, error: 'Duffel is not configured yet. Add DUFFEL_ACCESS_TOKEN in Lovable Secrets to enable live flight offers.', sources: [], estimates: null };
    const { searchFlights } = await import('./flights.server');
    try { return { allowed: true, error: '', ...(await searchFlights(data)) }; }
    catch (error) { console.error('Flight search failed', error); return { allowed: true, error: 'The search could not be run right now. Please try again in a moment.', sources: [], estimates: null }; }
  });
