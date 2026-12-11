import { cleanDayEstimates, cleanFlights, flightLinks, monthLink, type FlightEstimates, type FlightSearch, type FlightSource } from './flights';
import { firecrawl } from './price-search.server';

const FLIGHT_SCHEMA = { type: 'object', properties: { flights: { type: 'array', items: { type: 'object', properties: { airline: { type: 'string' }, price: { type: 'number' }, currency: { type: 'string' }, priceNote: { type: 'string' }, outbound: { type: 'string' }, inbound: { type: 'string' }, duration: { type: 'string' }, stops: { type: 'number' }, stopover: { type: 'string' }, baggage: { type: 'string' } }, required: ['airline'] } } } };
const FLIGHT_PROMPT = 'List up to 10 flight options shown in the search results on this page, cheapest first. For each: airline (every airline of the option), price as a number exactly as shown, currency as a 3-letter code, priceNote copying the words that say what the price covers (for example "per person" or "total for 2 travellers"), outbound as the departure and arrival times of the outbound flight (for example "18:25 - 21:10"), inbound the same for the return flight if there is one, duration of the outbound flight, stops as the number of stops on the outbound flight (0 for direct), stopover naming the stopover airports if any, and baggage copying any words on the option that say which bags are included (leave it empty when no such words are shown). Skip adverts and anything without a visible price. Do not invent or estimate anything that is not shown.';
const MONTH_SCHEMA = { type: 'object', properties: { currency: { type: 'string' }, days: { type: 'array', items: { type: 'object', properties: { day: { type: 'number' }, price: { type: 'number' } }, required: ['day', 'price'] } } } };
const MONTH_PROMPT = 'This page shows a monthly price calendar. From the Depart calendar only (not the Return calendar), list every day of the month that has a price next to it: day as the day number and price as the number shown. Also give the currency of the prices as a 3-letter code. Leave out days without a price. Do not invent prices.';

// maxAge 0 makes the site be read again now, so a result is never an older saved copy.
async function readPage<T>(url: string, schema: unknown, prompt: string): Promise<T | undefined> {
  const result = (await firecrawl('scrape', { url, onlyMainContent: true, timeout: 50000, maxAge: 0, waitFor: 4000, formats: [{ type: 'json', schema, prompt }] })) as { data?: { json?: T } };
  return result.data?.json;
}

async function liveSource(id: string, input: FlightSearch, bagsFiltered: boolean): Promise<FlightSource> {
  const link = flightLinks(input).find((l) => l.id === id);
  if (!link) throw new Error(`Unknown flight site ${id}`);
  const base = { id, site: link.site, link: link.url, bagsFiltered };
  try {
    const found = await readPage<{ flights?: unknown }>(link.url, FLIGHT_SCHEMA, FLIGHT_PROMPT);
    return { ...base, offers: cleanFlights(found?.flights, { directOnly: input.direct }), failed: false, readAt: new Date().toISOString() };
  } catch (error) { console.error(`Flight lookup failed for ${link.site}`, error); return { ...base, offers: [], failed: true, readAt: new Date().toISOString() }; }
}

async function monthEstimates(input: FlightSearch): Promise<FlightEstimates> {
  const link = monthLink(input);
  const base = { site: 'Skyscanner', link, month: input.depart.slice(0, 7) };
  try {
    const found = await readPage<{ currency?: unknown; days?: unknown }>(link, MONTH_SCHEMA, MONTH_PROMPT);
    return { ...base, currency: typeof found?.currency === 'string' ? found.currency.trim().slice(0, 4) : '', days: cleanDayEstimates(found?.days, input, new Date()), failed: false };
  } catch (error) { console.error('Flight estimate lookup failed', error); return { ...base, currency: '', days: [], failed: true }; }
}

// Each site is read on its own, so one blocked site never hides the others.
export async function searchFlights(input: FlightSearch): Promise<{ sources: FlightSource[]; estimates: FlightEstimates }> {
  const [kayak, skyscanner, estimates] = await Promise.all([liveSource('kayak', input, input.bags !== 'none'), liveSource('skyscanner', input, false), monthEstimates(input)]);
  return { sources: [kayak, skyscanner], estimates };
}
