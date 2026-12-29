import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { lookupFlight } from './flight-tracking.server';

export const trackingInputSchema = z.object({
  ident: z.string().trim().toUpperCase().regex(/^[A-Z0-9]{2,3}\s?[-]?[0-9]{1,4}[A-Z]?$/, 'Enter a valid airline flight number, such as LX123 or BA 456.').transform((value) => value.replace(/[\s-]/g, '')),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose the flight date.').refine((value) => { const parsed = new Date(`${value}T00:00:00.000Z`); return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value; }, 'Choose a valid calendar date.'),
});

// Signed-in travellers only: each lookup uses the metered flight-status provider.
export const trackFlight = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => trackingInputSchema.parse(data))
  .handler(async ({ data }) => {
    try {
      return await lookupFlight(data.ident, data.date);
    } catch (error) {
      console.error('Flight tracking request failed', error);
      return { provider: 'FlightAware' as const, checkedAt: new Date().toISOString(), flights: [], error: 'The flight could not be checked right now. Please try again.' };
    }
  });
