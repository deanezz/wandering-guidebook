import { cleanOffers, siteName, staySearchLinks, type PriceSource, type StaySearch, type TicketSearch } from './price-search';

const GATEWAY = 'https://connector-gateway.lovable.dev/firecrawl/v2';
const OFFER_SCHEMA = { type: 'object', properties: { offers: { type: 'array', items: { type: 'object', properties: { name: { type: 'string' }, price: { type: 'number' }, currency: { type: 'string' }, priceNote: { type: 'string' }, url: { type: 'string' } }, required: ['name'] } } } };
// Pages that discuss prices but do not sell anything.
const NOT_SELLERS = ['facebook.com', 'reddit.com', 'instagram.com', 'tiktok.com', 'youtube.com', 'x.com', 'twitter.com', 'pinterest.com', 'quora.com', 'wikipedia.org'];

export async function firecrawl(path: 'scrape' | 'search', body: unknown): Promise<unknown> {
  const lovableKey = process.env['LOVABLE_API_KEY'];
  const connectionKey = process.env['FIRECRAWL_API_KEY'];
  if (!lovableKey || !connectionKey) throw new Error('Web search is not configured');
  const response = await fetch(`${GATEWAY}/${path}`, {
    method: 'POST', signal: AbortSignal.timeout(58000),
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${lovableKey}`, 'X-Connection-Api-Key': connectionKey },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const errorBody = await response.text();
    console.error(`Web search request failed [${response.status}]: ${errorBody}`);
    throw new Error(`Web search request failed [${response.status}]`);
  }
  return response.json();
}

// maxAge 0 makes the site be read again now, so a price is never an older saved copy.
async function readOffers(url: string, prompt: string): Promise<unknown> {
  const result = (await firecrawl('scrape', { url, onlyMainContent: true, timeout: 50000, maxAge: 0, formats: [{ type: 'json', schema: OFFER_SCHEMA, prompt }] })) as { data?: { json?: { offers?: unknown } } };
  return result.data?.json?.offers;
}

async function findPages(query: string, limit: number): Promise<{ url: string }[]> {
  const result = (await firecrawl('search', { query, limit })) as { data?: { web?: { url?: unknown }[] } };
  return (result.data?.web ?? []).flatMap((r) => (typeof r.url === 'string' ? [{ url: r.url }] : []));
}

async function source(base: Omit<PriceSource, 'offers' | 'failed'>, load: () => Promise<PriceSource['offers']>): Promise<PriceSource> {
  try { return { ...base, offers: await load(), failed: false }; }
  catch (error) { console.error(`Price lookup failed for ${base.site}`, error); return { ...base, offers: [], failed: true }; }
}

const stayPrompt = 'List up to 8 places to stay shown in the search results on this page. For each: its name, the price shown as a number, the currency as a 3-letter code, priceNote copying the words next to the price that say what it covers (for example "3 nights, 2 adults" or "per night"), and the link to that listing. Leave out anything without a visible price. Do not invent prices.';

// Listing links can come back without the dates, so they are put back before a member follows them.
function withStayDates(url: string, input: StaySearch): string {
  const link = new URL(url);
  link.searchParams.set('checkin', input.checkIn);
  link.searchParams.set('checkout', input.checkOut);
  link.searchParams.set('group_adults', String(input.guests));
  return link.toString();
}

// Hostelworld has no search page that can be opened from a place name, so its listing page for the place is read instead.
async function searchHostels(input: StaySearch): Promise<PriceSource> {
  const base = { id: 'hostelworld', site: 'Hostelworld', exactDates: false };
  const home = 'https://www.hostelworld.com/';
  try {
    const pages = await findPages(`hostels in ${input.place} site:hostelworld.com/hostels`, 5);
    const listing = pages.find((p) => siteName(p.url) === 'hostelworld.com' && !p.url.includes('/hostels/p/'));
    if (!listing) return { ...base, link: home, offers: [], failed: false };
    return source({ ...base, link: listing.url }, async () => cleanOffers(await readOffers(listing.url, 'List up to 8 hostels shown on this page. For each: its name, the lowest price shown as a number, the currency as a 3-letter code, priceNote copying the words next to the price (for example "dorms from" or "privates from"), and the link to that hostel. Leave out anything without a visible price. Do not invent prices.'), listing.url, 'hostelworld.com'));
  } catch (error) { console.error('Price lookup failed for Hostelworld', error); return { ...base, link: home, offers: [], failed: true }; }
}

export async function searchStays(input: StaySearch): Promise<PriceSource[]> {
  const links = staySearchLinks(input);
  return Promise.all([
    source({ id: 'booking', site: 'Booking.com', link: links.booking, exactDates: true }, async () => cleanOffers(await readOffers(links.booking, stayPrompt), links.booking, 'booking.com').map((offer) => ({ ...offer, url: withStayDates(offer.url, input) }))),
    source({ id: 'airbnb', site: 'Airbnb', link: links.airbnb, exactDates: true }, async () => cleanOffers(await readOffers(links.airbnb, stayPrompt), links.airbnb, 'airbnb.com')),
    searchHostels(input),
  ]);
}

export async function searchTickets(input: TicketSearch): Promise<PriceSource[]> {
  const when = input.date ? ` ${new Date(`${input.date}T00:00:00Z`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })}` : '';
  const pages = (await findPages(`${input.what} ${input.place}${when} official tickets price`, 10))
    .filter((p) => { const host = siteName(p.url); return host !== '' && !NOT_SELLERS.some((n) => host === n || host.endsWith(`.${n}`)); });
  const seen = new Set<string>();
  const chosen = pages.filter((p) => { const host = siteName(p.url); if (seen.has(host)) return false; seen.add(host); return true; }).slice(0, 4);
  const prompt = `This page may sell tickets or bookings for "${input.what}" in ${input.place}. List up to 6 tickets or bookable options that this website itself sells for it. For each: its name, the price shown as a number, the currency as a 3-letter code, priceNote copying the words next to the price that say what it covers (for example "per adult" or "day ticket"), and the link to book it. If this page only talks about prices and sells nothing, or shows no prices, return an empty list. Do not invent prices.`;
  return Promise.all(chosen.map((p) => source({ id: siteName(p.url), site: siteName(p.url), link: p.url, exactDates: false }, async () => cleanOffers(await readOffers(p.url, prompt), p.url))));
}
