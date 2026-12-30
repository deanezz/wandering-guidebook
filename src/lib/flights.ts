import { z } from 'zod';

// Flight searches can be made up to this many days ahead; airlines rarely sell further out.
export const MAX_DAYS_AHEAD = 330;
export const MAX_FLIGHTS = 8;
export const MAX_DAY_ESTIMATES = 5;
const DAY = 86400000;
const isoDate = /^\d{4}-\d{2}-\d{2}$/;
const toDay = (value: string) => {
  if (!isoDate.test(value)) return NaN;
  const time = Date.parse(`${value}T00:00:00Z`);
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value ? time : NaN;
};
const dayOf = (time: number) => new Date(time).toISOString().slice(0, 10);

const code = z.string().trim().toUpperCase().regex(/^[A-Z]{3}$/, 'Choose each airport from the list, or type its 3-letter code.');
export const BAG_CHOICES = [{ value: 'none', label: 'No bag needed' }, { value: 'cabin', label: 'Cabin bag' }, { value: 'checked', label: 'Checked bag' }] as const;
export const flightSearchSchema = z.object({
  from: code, to: code,
  depart: z.string().regex(isoDate, 'Choose your departure date.'),
  // Empty for a one-way trip.
  ret: z.string().regex(isoDate).or(z.literal('')),
  passengers: z.number().int().min(1).max(8),
  bags: z.enum(['none', 'cabin', 'checked']),
  direct: z.boolean(),
}).refine((d) => d.from !== d.to, { message: 'Choose two different airports.' });
export type FlightSearch = z.infer<typeof flightSearchSchema>;

// Returns a message for dates that cannot be searched, or '' when they are fine.
export function flightDatesProblem(input: Pick<FlightSearch, 'depart' | 'ret'>, today: Date): string {
  const start = toDay(input.depart);
  if (Number.isNaN(start)) return 'Choose your departure date.';
  const now = toDay(today.toISOString().slice(0, 10));
  if (start < now) return 'Choose a departure date that is today or later.';
  if (start > now + MAX_DAYS_AHEAD * DAY) return `Choose a departure date within the next ${MAX_DAYS_AHEAD} days — airlines rarely sell flights further ahead.`;
  if (input.ret) {
    const end = toDay(input.ret);
    if (Number.isNaN(end) || end < start) return 'Choose a return date on or after your departure.';
    if (end > now + (MAX_DAYS_AHEAD + 30) * DAY) return 'Choose an earlier return date.';
  }
  return '';
}

const short = (date: string) => date.slice(2).replaceAll('-', '');
const kayakFilters = (input: FlightSearch) => [input.direct ? 'stops=0' : '', input.bags === 'checked' ? 'bfc=1' : input.bags === 'cabin' ? 'cfc=1' : ''].filter(Boolean).join(';');
function kayakStyle(host: string, path: string, input: FlightSearch, route: string, dates: string): string {
  const filters = kayakFilters(input);
  return `https://${host}/${path}/${route}/${dates}${input.passengers > 1 ? `/${input.passengers}adults` : ''}?sort=price_a${filters ? `&fs=${filters}` : ''}`;
}
function skyscanner(input: FlightSearch, when: string): string {
  return `https://www.skyscanner.ie/transport/flights/${input.from.toLowerCase()}/${input.to.toLowerCase()}/${when}adultsv2=${input.passengers}&cabinclass=economy&rtn=${input.ret ? 1 : 0}&preferdirects=${input.direct}&currency=EUR`;
}

export type FlightLink = { id: string; site: string; url: string; note: string };
// Search pages on each comparison site, already filled in with the trip. No prices are involved.
export function flightLinks(input: FlightSearch): FlightLink[] {
  const dates = input.ret ? `${input.depart}/${input.ret}` : input.depart;
  const route = `${input.from}-${input.to}`;
  const people = input.passengers === 1 ? '1 adult' : `${input.passengers} adults`;
  const google = `Flights from ${input.from} to ${input.to} on ${input.depart}${input.ret ? ` through ${input.ret}` : ' one way'} for ${people}${input.direct ? ' nonstop' : ''}`;
  const bagNote = input.bags === 'none' ? '' : `Your ${input.bags} bag is already selected.`;
  const bagTodo = input.bags === 'none' ? '' : `Add your ${input.bags} bag in the filters there.`;
  return [
    { id: 'google', site: 'Google Flights', url: `https://www.google.com/travel/flights?q=${encodeURIComponent(google)}&curr=EUR&hl=en`, note: bagTodo },
    { id: 'skyscanner', site: 'Skyscanner', url: skyscanner(input, `${short(input.depart)}/${input.ret ? `${short(input.ret)}/` : ''}?`), note: bagTodo },
    { id: 'kayak', site: 'Kayak', url: kayakStyle('www.kayak.ie', 'flights', input, route, dates), note: bagNote },
    { id: 'momondo', site: 'Momondo', url: kayakStyle('www.momondo.com', 'flight-search', input, route, dates), note: bagNote },
  ];
}

// The month view of lowest recent fares for the departure month.
export function monthLink(input: FlightSearch): string {
  const month = short(input.depart).slice(0, 4);
  return skyscanner(input, `?oym=${month}${input.ret ? `&iym=${short(input.ret).slice(0, 4)}` : ''}&`);
}

export type CheaperWay = { id: 'dates' | 'airports' | 'nearby'; title: string; text: string; links: { label: string; url: string }[] };
// Ways to look for a cheaper trip. They open real searches; no prices are stated here.
export function cheaperWays(input: FlightSearch): CheaperWay[] {
  const flex = (date: string) => `${date}-flexible-3days`;
  const flexDates = input.ret ? `${flex(input.depart)}/${flex(input.ret)}` : flex(input.depart);
  const exactDates = input.ret ? `${input.depart}/${input.ret}` : input.depart;
  return [
    { id: 'dates', title: 'Flexible dates', text: 'Moving a trip by a day or two is usually the simplest way to pay less. Midweek flights and very early or late departures tend to be cheaper than Friday evenings and Sundays.', links: [
      { label: 'Kayak — 3 days either side', url: kayakStyle('www.kayak.ie', 'flights', input, `${input.from}-${input.to}`, flexDates) },
      { label: 'Skyscanner — the whole month', url: monthLink(input) },
    ] },
    { id: 'airports', title: 'Alternative airports', text: 'Many cities are served by more than one airport, and low-cost airlines often use the smaller one. Add the cost and time of getting to and from it before you decide.', links: [
      { label: 'Kayak — include nearby airports', url: kayakStyle('www.kayak.ie', 'flights', input, `${input.from},nearby-${input.to},nearby`, exactDates) },
    ] },
    { id: 'nearby', title: 'Nearby destinations', text: `Flying into a nearby city and finishing the journey by train or bus can cost less than flying straight there. See where is cheap to reach from ${input.from}.`, links: [
      { label: `Skyscanner — everywhere from ${input.from}`, url: `https://www.skyscanner.ie/transport/flights-from/${input.from.toLowerCase()}/` },
      { label: `Kayak Explore — map from ${input.from}`, url: `https://www.kayak.ie/explore/${input.from}-anywhere` },
    ] },
  ];
}

export type FlightOffer = { id?: string; airline: string; price: number; currency: string; note: string; outbound: string; inbound: string; duration: string; stops: number | null; stopover: string; baggage: string; expiresAt?: string };
// One site's prices, read for the exact trip at readAt. bagsFiltered says whether the bag choice was applied to them.
export type FlightSource = { id: string; site: string; link: string; offers: FlightOffer[]; failed: boolean; readAt: string; bagsFiltered: boolean; environment?: 'live' | 'test' };

// An offer with an invalid expiry cannot safely be treated as current.
export function isFlightOfferExpired(offer: Pick<FlightOffer, 'expiresAt'>, now = Date.now()): boolean {
  if (!offer.expiresAt) return false;
  const expiry = Date.parse(offer.expiresAt);
  return !Number.isFinite(expiry) || expiry <= now;
}
export type DayEstimate = { date: string; price: number; url: string };
export type FlightEstimates = { site: string; link: string; month: string; currency: string; days: DayEstimate[]; failed: boolean };

const text = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

// Keeps only flights with an airline and a real price, cheapest first. Details that were not shown stay empty rather than being guessed.
export function cleanFlights(raw: unknown, options: { directOnly: boolean }): FlightOffer[] {
  if (!Array.isArray(raw)) return [];
  const offers: FlightOffer[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const o = item as Record<string, unknown>;
    const airline = text(o['airline'], 80);
    const price = typeof o['price'] === 'number' ? o['price'] : NaN;
    if (!airline || !Number.isFinite(price) || price <= 0 || price > 20000) continue;
    const rawStops = o['stops'];
    const stops = typeof rawStops === 'number' && Number.isInteger(rawStops) && rawStops >= 0 && rawStops <= 4 ? rawStops : null;
    if (options.directOnly && stops !== 0) continue;
    const baggage = text(o['baggage'], 90);
    offers.push({ airline, price, currency: text(o['currency'], 4), note: text(o['priceNote'], 90), outbound: text(o['outbound'], 40), inbound: text(o['inbound'], 40), duration: text(o['duration'], 20), stops, stopover: stops ? text(o['stopover'], 80) : '', baggage: /bag|luggage/i.test(baggage) ? baggage : '' });
  }
  return offers.sort((a, b) => a.price - b.price).slice(0, MAX_FLIGHTS);
}

export function stopsLabel(stops: number | null): string {
  return stops === null ? '' : stops === 0 ? 'Direct' : stops === 1 ? '1 stop' : `${stops} stops`;
}

// The same trip moved to another departure day, keeping its length.
export function shiftTrip(input: FlightSearch, depart: string): FlightSearch {
  if (!input.ret) return { ...input, depart };
  return { ...input, depart, ret: dayOf(toDay(depart) + (toDay(input.ret) - toDay(input.depart))) };
}

// Keeps the cheapest real day prices in the departure month, never a day that has passed.
export function cleanDayEstimates(raw: unknown, input: FlightSearch, today: Date): DayEstimate[] {
  if (!Array.isArray(raw)) return [];
  const month = input.depart.slice(0, 7);
  const now = toDay(today.toISOString().slice(0, 10));
  const byDate = new Map<string, number>();
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const o = item as Record<string, unknown>;
    const day = o['day'];
    const price = o['price'];
    if (typeof day !== 'number' || !Number.isInteger(day) || day < 1 || day > 31) continue;
    if (typeof price !== 'number' || !Number.isFinite(price) || price <= 0 || price > 20000) continue;
    const date = `${month}-${String(day).padStart(2, '0')}`;
    const time = toDay(date);
    if (Number.isNaN(time) || dayOf(time) !== date || time < now) continue;
    const existing = byDate.get(date);
    if (existing === undefined || price < existing) byDate.set(date, price);
  }
  return [...byDate].map(([date, price]) => ({ date, price, url: flightLinks(shiftTrip(input, date)).find((l) => l.id === 'skyscanner')?.url ?? '' }))
    .sort((a, b) => a.price - b.price || a.date.localeCompare(b.date)).slice(0, MAX_DAY_ESTIMATES);
}
