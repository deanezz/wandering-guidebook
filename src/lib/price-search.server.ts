import { cleanOffers, siteName, staySearchLinks, type PriceSource, type StaySearch, type TicketSearch } from './price-search';
import { searchViatorActivities } from './viator-activities.server';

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

async function source(base: Omit<PriceSource, 'offers' | 'failed' | 'readAt' | 'priceBasis' | 'status'>, load: () => Promise<PriceSource['offers']>): Promise<PriceSource> {
  try { return { ...base, offers: await load(), failed: false, readAt: new Date().toISOString(), priceBasis: 'observed_listing', status: 'available' }; }
  catch (error) { console.error(`Price lookup failed for ${base.site}`, error); return { ...base, offers: [], failed: true, readAt: new Date().toISOString(), priceBasis: 'observed_listing', status: 'unavailable' }; }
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


type DuffelStayResult = {
  id?: string;
  cheapest_rate_total_amount?: string;
  cheapest_rate_currency?: string;
  accommodation?: {
    name?: string;
    rating?: number;
    review_score?: number;
    review_count?: number;
    location?: { address?: { line_one?: string; city_name?: string; region?: string; country_code?: string }; geographic_coordinates?: { latitude?: number; longitude?: number } };
  };
};
type DuffelStayResponse = { data?: { results?: DuffelStayResult[] } };

const geocodeCache = new Map<string, { latitude: number; longitude: number }>();
async function geocodeStayPlace(place: string): Promise<{ latitude: number; longitude: number }> {
  const key = place.trim().toLocaleLowerCase();
  const cached = geocodeCache.get(key);
  if (cached) return cached;
  const url = new URL('https://photon.komoot.io/api/');
  url.searchParams.set('q', place);
  url.searchParams.set('limit', '1');
  const response = await fetch(url, { headers: { Accept: 'application/json', 'User-Agent': 'WanderingGuidebook/1.0' }, signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error('The destination could not be located. Please try a more specific city or region.');
  const payload = await response.json() as { features?: Array<{ geometry?: { coordinates?: [number, number] } }> };
  const coordinates = payload.features?.[0]?.geometry?.coordinates;
  if (!coordinates || !Number.isFinite(coordinates[0]) || !Number.isFinite(coordinates[1])) throw new Error('We could not find that destination. Try adding the country name.');
  const result = { longitude: coordinates[0], latitude: coordinates[1] };
  geocodeCache.set(key, result);
  return result;
}

async function searchDuffelStays(input: StaySearch): Promise<PriceSource> {
  const base = { id: 'duffel-stays', site: 'Duffel Stays', link: '', exactDates: true };
  const token = process.env['DUFFEL_ACCESS_TOKEN'];
  if (!token) return { ...base, offers: [], failed: true, status: 'not_configured' as const, readAt: new Date().toISOString(), priceBasis: 'supplier_quote' as const };
  try {
    const location = await geocodeStayPlace(input.place);
    const response = await fetch('https://api.duffel.com/stays/search', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Duffel-Version': 'v2',
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ data: {
        check_in_date: input.checkIn,
        check_out_date: input.checkOut,
        guests: Array.from({ length: input.guests }, () => ({ type: 'adult' })),
        rooms: input.rooms,
        location: { radius: 5, geographic_coordinates: location },
        accommodation_type_includes: ['hotel', 'apartment', 'hostel', 'guest_house'],
        free_cancellation_only: false,
      } }),
      signal: AbortSignal.timeout(45000),
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => '');
      console.error('Duffel Stays search failed', response.status, detail.slice(0, 800));
      if (response.status === 401 || response.status === 403) throw new Error('Duffel Stays is not enabled for this API account yet. Request Stays access in your Duffel dashboard, then retry.');
      throw new Error('Duffel could not return live accommodation for those dates. Please try again.');
    }
    const payload = await response.json() as DuffelStayResponse;
    const nights = Math.max(1, Math.round((Date.parse(input.checkOut + 'T00:00:00Z') - Date.parse(input.checkIn + 'T00:00:00Z')) / 86400000));
    const offers = (payload.data?.results ?? []).flatMap((result) => {
      const name = result.accommodation?.name?.trim();
      const amount = Number(result.cheapest_rate_total_amount);
      const currency = result.cheapest_rate_currency ?? '';
      if (!name || !Number.isFinite(amount) || amount <= 0 || !/^[A-Z]{3}$/.test(currency)) return [];
      const address = result.accommodation?.location?.address;
      const placeLabel = [address?.line_one, address?.city_name, address?.region, address?.country_code].filter(Boolean).join(', ');
      const score = typeof result.accommodation?.review_score === 'number' ? ` · Guest score ${result.accommodation.review_score}/10` : '';
      const stars = typeof result.accommodation?.rating === 'number' ? ` · ${result.accommodation.rating}-star` : '';
      return [{
        name,
        price: amount,
        currency,
        note: `Total for ${nights} nights · ${input.guests} guests · ${input.rooms} room(s)${stars}${score}${placeLabel ? ` · ${placeLabel}` : ''}`,
        url: '',
      }];
    }).sort((a, b) => a.price - b.price).slice(0, 20);
    return { ...base, offers, failed: false, status: 'available', readAt: new Date().toISOString(), priceBasis: 'supplier_quote' };
  } catch (error) {
    console.error('Duffel Stays lookup failed', error);
    return { ...base, offers: [], failed: true, status: 'unavailable', readAt: new Date().toISOString(), priceBasis: 'supplier_quote' };
  }
}

export async function searchStays(input: StaySearch): Promise<PriceSource[]> {
  const links = staySearchLinks(input);
  return Promise.all([
    source({ id: 'booking', site: 'Booking.com', link: links.booking, exactDates: true }, async () => cleanOffers(await readOffers(links.booking, stayPrompt), links.booking, 'booking.com').map((offer) => ({ ...offer, url: withStayDates(offer.url, input) }))),
    source({ id: 'airbnb', site: 'Airbnb', link: links.airbnb, exactDates: true }, async () => cleanOffers(await readOffers(links.airbnb, stayPrompt), links.airbnb, 'airbnb.com')),
    searchHostels(input),
    searchDuffelStays(input),
  ]);
}

export async function searchTickets(input: TicketSearch): Promise<PriceSource[]> {
  const when = input.date ? ` ${new Date(`${input.date}T00:00:00Z`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })}` : '';
  const pages = (await findPages(`${input.what} ${input.place}${when} official tickets price`, 10))
    .filter((p) => { const host = siteName(p.url); return host !== '' && !NOT_SELLERS.some((n) => host === n || host.endsWith(`.${n}`)); });
  const seen = new Set<string>();
  const chosen = pages.filter((p) => { const host = siteName(p.url); if (seen.has(host)) return false; seen.add(host); return true; }).slice(0, 4);
  const prompt = `This page may sell tickets or bookings for "${input.what}" in ${input.place}. List up to 6 tickets or bookable options that this website itself sells for it. For each: its name, the price shown as a number, the currency as a 3-letter code, priceNote copying the words next to the price that say what it covers (for example "per adult" or "day ticket"), and the link to book it. If this page only talks about prices and sells nothing, or shows no prices, return an empty list. Do not invent prices.`;
  const sellerSources = await Promise.all(chosen.map((p) => source({ id: siteName(p.url), site: siteName(p.url), link: p.url, exactDates: false }, async () => cleanOffers(await readOffers(p.url, prompt), p.url))));
  const viator = await searchViatorActivities(input);
  return [...viator, ...sellerSources];
}
