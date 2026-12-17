import { createServerFn } from '@tanstack/react-start';
import { priceSearchSchema, stayDatesProblem, type PriceSource } from './price-search';

export const getPriceAccess = createServerFn({ method: 'GET' }).handler(async () => ({ allowed: true }));

export const comparePrices = createServerFn({ method: 'POST' })
  .inputValidator((d) => priceSearchSchema.parse(d))
  .handler(async ({ data }): Promise<{ allowed: boolean; error: string; sources: PriceSource[] }> => {
    if (data.kind === 'stays') { const problem = stayDatesProblem(data, new Date()); if (problem) return { allowed: true, error: problem, sources: [] }; }
    const { searchStays, searchTickets } = await import('./price-search.server');
    try { return { allowed: true, error: '', sources: data.kind === 'stays' ? await searchStays(data) : await searchTickets(data) }; }
    catch (error) { console.error('Price comparison failed', error); return { allowed: true, error: 'The search could not be run right now. Please try again in a moment.', sources: [] }; }
  });
