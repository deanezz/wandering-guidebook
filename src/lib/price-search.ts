import { z } from 'zod';

// Who may run a price comparison: paying members, and the journal owner.
export function canComparePrices(input: { member: boolean; owner: boolean }): boolean {
  return input.member || input.owner;
}

export const MAX_NIGHTS = 30;
const DAY = 86400000;
const isoDate = /^\d{4}-\d{2}-\d{2}$/;
const toDay = (value: string) => (isoDate.test(value) ? Date.parse(`${value}T00:00:00Z`) : NaN);

export function nightsBetween(checkIn: string, checkOut: string): number {
  return Math.round((toDay(checkOut) - toDay(checkIn)) / DAY);
}

// Returns a message for dates that cannot be searched, or '' when they are fine.
export function stayDatesProblem(input: { checkIn: string; checkOut: string }, today: Date): string {
  const start = toDay(input.checkIn);
  const end = toDay(input.checkOut);
  if (Number.isNaN(start) || Number.isNaN(end)) return 'Choose your arrival and departure dates.';
  if (start < Date.parse(`${today.toISOString().slice(0, 10)}T00:00:00Z`)) return 'Choose an arrival date that is today or later.';
  if (end <= start) return 'Choose a departure date after your arrival.';
  if (nightsBetween(input.checkIn, input.checkOut) > MAX_NIGHTS) return `Choose a stay of ${MAX_NIGHTS} nights or fewer.`;
  return '';
}

// Search words are plain names only, so they can never carry instructions into the web lookup.
const PLAIN_WORDS = /^[\p{L}\p{N} .,'’&()/-]+$/u;
const place = z.string().trim().min(2, 'Enter a place.').max(80, 'Use a shorter place name.').regex(PLAIN_WORDS, 'Use only letters, numbers and simple punctuation in the place name.');
export const staySearchSchema = z.object({ kind: z.literal('stays'), place, checkIn: z.string(), checkOut: z.string(), guests: z.number().int().min(1).max(8), rooms: z.number().int().min(1).max(4).default(1) });
export const ticketSearchSchema = z.object({ kind: z.literal('tickets'), place, what: z.string().trim().min(2, 'Say what you are looking for.').max(80, 'Use a shorter description.').regex(PLAIN_WORDS, 'Use only letters, numbers and simple punctuation.'), date: z.string().regex(isoDate).or(z.literal('')) });
export const priceSearchSchema = z.discriminatedUnion('kind', [staySearchSchema, ticketSearchSchema]);
export type StaySearch = z.infer<typeof staySearchSchema>;
export type TicketSearch = z.infer<typeof ticketSearchSchema>;
export type PriceSearch = z.infer<typeof priceSearchSchema>;

// Search pages on each stay site, already filled in with the place and dates.
export function staySearchLinks(input: StaySearch) {
  const q = encodeURIComponent(input.place);
  return {
    booking: `https://www.booking.com/searchresults.html?ss=${q}&checkin=${input.checkIn}&checkout=${input.checkOut}&group_adults=${input.guests}&no_rooms=1&selected_currency=EUR`,
    airbnb: `https://www.airbnb.com/s/${q}/homes?checkin=${input.checkIn}&checkout=${input.checkOut}&adults=${input.guests}&currency=EUR`,
  };
}

export type PriceOffer = { name: string; price: number; currency: string; note: string; url: string };
export type PriceSource = { id: string; site: string; link: string; exactDates: boolean; offers: PriceOffer[]; failed: boolean; readAt?: string; priceBasis?: 'observed_listing' | 'supplier_quote' | 'from_price'; status?: 'available' | 'unavailable' | 'not_configured' };
export const MAX_OFFERS = 6;

const hostOf = (url: string) => { try { const u = new URL(url); return u.protocol === 'https:' || u.protocol === 'http:' ? u.hostname.replace(/^www\./, '') : ''; } catch { return ''; } };
export const siteName = (url: string) => hostOf(url);

// Keeps only offers with a real price, and only links that stay on the allowed site (when one is given).
export function cleanOffers(raw: unknown, fallbackUrl: string, allowedHost?: string): PriceOffer[] {
  if (!Array.isArray(raw)) return [];
  const offers: PriceOffer[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const o = item as Record<string, unknown>;
    const name = typeof o['name'] === 'string' ? o['name'].trim().slice(0, 140) : '';
    const price = typeof o['price'] === 'number' ? o['price'] : NaN;
    if (!name || !Number.isFinite(price) || price <= 0 || price > 100000) continue;
    const currency = typeof o['currency'] === 'string' ? o['currency'].trim().slice(0, 4) : '';
    const note = typeof o['priceNote'] === 'string' ? o['priceNote'].trim().slice(0, 90) : '';
    const host = typeof o['url'] === 'string' ? hostOf(o['url']) : '';
    const linkOk = host !== '' && (!allowedHost || host === allowedHost || host.endsWith(`.${allowedHost}`));
    offers.push({ name, price, currency, note, url: linkOk ? (o['url'] as string) : fallbackUrl });
  }
  return offers.sort((a, b) => a.price - b.price).slice(0, MAX_OFFERS);
}

export function formatPrice(offer: Pick<PriceOffer, 'price' | 'currency'>): string {
  const amount = Number.isInteger(offer.price) ? String(offer.price) : offer.price.toFixed(2);
  if (/^[A-Za-z]{3}$/.test(offer.currency)) {
    try { return new Intl.NumberFormat('en-GB', { style: 'currency', currency: offer.currency.toUpperCase(), maximumFractionDigits: Number.isInteger(offer.price) ? 0 : 2 }).format(offer.price); } catch { return `${amount} ${offer.currency}`; }
  }
  return offer.currency ? `${offer.currency}${amount}` : amount;
}

// How long a link to a photo or video stays valid. Short, so unpublished media stops being reachable soon after.
export const MEDIA_LINK_SECONDS = 900;
