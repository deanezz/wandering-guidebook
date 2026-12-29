import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { flightDatesProblem, flightSearchSchema, type FlightEstimates, type FlightSource } from './flights';

type FlightResult = { allowed: boolean; error: string; sources: FlightSource[]; estimates: FlightEstimates | null };

// Signed-in travellers only: each search uses the metered airline-offers provider.
export const findFlights = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => flightSearchSchema.parse(d))
  .handler(async ({ data }): Promise<FlightResult> => {
    const problem = flightDatesProblem(data, new Date());
    if (problem) return { allowed: true, error: problem, sources: [], estimates: null };
    if (!process.env['DUFFEL_ACCESS_TOKEN']) return { allowed: true, error: 'Live flight offers are currently unavailable. Please try again later or compare prices directly with an airline.', sources: [], estimates: null };
    const { searchFlights } = await import('./flights.server');
    try { return { allowed: true, error: '', ...(await searchFlights(data)) }; }
    catch (error) { console.error('Flight search failed', error); return { allowed: true, error: 'The search could not be run right now. Please try again in a moment.', sources: [], estimates: null }; }
  });
