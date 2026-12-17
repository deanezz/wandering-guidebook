import { z } from 'zod';

type DetailField = { key: string; label: string; placeholder: string; options?: readonly string[] };
type KindConfig = { label: string; singular: string; path: '/stays' | '/restaurants' | '/activities' | '/nightlife' | '/hidden-gems' | '/tourist-traps' | '/transport'; categories: readonly string[]; tags: readonly string[]; areaLabel: string; summaryLabel: string; priceLabel: string; priceUnit: string; linkLabel: string; details: readonly DetailField[] };

export const PICK_KINDS = {
  stay: {
    label: 'Places to stay', singular: 'place to stay', path: '/stays',
    categories: ['Best budget accommodation', 'Best value-for-money hotels', 'Best boutique hotels', 'Best luxury worth the money', 'Best hostels & social accommodation', 'Best for couples', 'Best for groups'],
    tags: [], areaLabel: 'Location and neighbourhood', summaryLabel: 'Main advantages', priceLabel: 'Indicative nightly price', priceUnit: 'a night', linkLabel: 'Book direct',
    details: [
      { key: 'stay_type', label: 'Accommodation type', placeholder: '', options: ['Hotel', 'Boutique hotel', 'Hostel', 'Apartment', 'Guesthouse', 'Resort', 'Villa'] },
      { key: 'best_for', label: 'Best suited for', placeholder: 'e.g. Couples on a short city break' },
      { key: 'distance', label: 'Distance from major attractions', placeholder: 'e.g. 10 min walk to the old town' },
    ],
  },
  restaurant: {
    label: 'Restaurants & food', singular: 'restaurant', path: '/restaurants',
    categories: ['Best local restaurants', 'Cheap eats', 'Street food', 'Traditional dishes', 'Breakfast & brunch', 'Romantic restaurants', 'Beachfront restaurants', 'Rooftop dining', 'Vegetarian & vegan', 'Best Food Experiences Under €20'],
    tags: [], areaLabel: 'Location', summaryLabel: 'What it is like', priceLabel: 'Typical price per person', priceUnit: 'per person', linkLabel: 'Book a table',
    details: [
      { key: 'cuisine', label: 'Cuisine', placeholder: 'e.g. Portuguese seafood' },
      { key: 'atmosphere', label: 'Atmosphere', placeholder: 'e.g. Busy, loud and local' },
      { key: 'dishes', label: 'Recommended dishes', placeholder: 'e.g. Grilled sardines, pastel de nata' },
    ],
  },
  activity: {
    label: 'Activities, tickets & city passes', singular: 'activity', path: '/activities',
    categories: ['Best attractions', 'Skip-the-line tickets', 'City passes', 'Museums & cultural experiences', 'Boat trips & excursions', 'Adventure activities', 'Unique local experiences', 'Free activities', 'Best value for money'],
    tags: [], areaLabel: 'Location', summaryLabel: 'Description', priceLabel: 'Price or indicative price', priceUnit: '', linkLabel: 'Book tickets',
    details: [
      { key: 'duration', label: 'Typical duration', placeholder: 'e.g. 2–3 hours' },
      { key: 'advance_booking', label: 'Advance booking recommended', placeholder: '', options: ['Yes', 'No'] },
      { key: 'pass_name', label: 'Included in city pass', placeholder: 'Exact name of the city pass, if any' },
    ],
  },
  nightlife: {
    label: 'Nightlife & social experiences', singular: 'venue', path: '/nightlife',
    categories: ['Best clubs', 'Beach clubs', 'Rooftop bars', 'Pool parties', 'Beach parties', 'Festivals & events', 'Pub crawls', 'Social hostels & meeting places', 'Unique nightlife experiences'],
    tags: ['Budget Nightlife', 'Best Atmosphere', 'Premium Experience', 'Best for Meeting People'], areaLabel: 'Location', summaryLabel: 'Music and atmosphere', priceLabel: 'Typical entry cost', priceUnit: 'entry', linkLabel: 'Tickets & booking',
    details: [
      { key: 'dress_code', label: 'Dress code', placeholder: 'e.g. Smart casual, no beachwear' },
      { key: 'best_nights', label: 'Best nights to visit', placeholder: 'e.g. Thursday and Saturday' },
      { key: 'age_limit', label: 'Age restrictions', placeholder: 'e.g. 21+' },
    ],
  },
  gem: {
    label: 'Hidden gems', singular: 'hidden gem', path: '/hidden-gems',
    categories: ['Lesser-known destinations', 'Restaurants', 'Beaches', 'Viewpoints', 'Neighbourhoods', 'Experiences'],
    tags: ['Couples', 'Groups', 'Solo travellers'], areaLabel: 'Location', summaryLabel: 'What it is and why it is worth visiting', priceLabel: 'Estimated cost', priceUnit: '', linkLabel: 'More details',
    details: [
      { key: 'how_to_get_there', label: 'How to get there', placeholder: 'e.g. Bus 12 from the centre, 25 minutes' },
      { key: 'best_time', label: 'Best time to visit', placeholder: 'e.g. Sunset, weekdays in May or September' },
    ],
  },
  trap: {
    label: 'Tourist traps & travel mistakes', singular: 'piece of advice', path: '/tourist-traps',
    categories: ['Overpriced tourist attractions', 'Poor-value restaurants', 'Expensive transport mistakes', 'Unnecessary tickets & passes', 'Areas to be cautious in', 'Common scams', 'Booking mistakes', 'Things I wish I had known', 'Lessons I Learned the Hard Way'],
    tags: [], areaLabel: 'Location', summaryLabel: 'What goes wrong', priceLabel: 'What tourists commonly spend', priceUnit: '', linkLabel: 'The smarter option',
    details: [
      { key: 'smarter_alternative', label: 'Smarter alternative', placeholder: 'What to do instead' },
      { key: 'alternative_cost', label: 'What the smarter alternative costs', placeholder: 'e.g. About €4 by metro — only what you know' },
    ],
  },
  transport: {
    label: 'Getting around', singular: 'transport tip', path: '/transport',
    categories: ['Airport transfers', 'Public transport', 'Metro & bus', 'Train connections', 'Taxi & ride-hailing', 'Car rentals', 'Scooter rentals', 'Ferry connections', 'Intercity transport', 'Common transport mistakes'],
    tags: [], areaLabel: 'Route or area', summaryLabel: 'How it works', priceLabel: 'Approximate price', priceUnit: '', linkLabel: 'Official booking',
    details: [
      { key: 'journey_time', label: 'Journey time', placeholder: 'e.g. 35 minutes to the centre' },
      { key: 'convenience', label: 'Convenience and safety', placeholder: 'e.g. Easy with luggage, runs until midnight' },
      { key: 'apps', label: 'Recommended apps', placeholder: 'e.g. Bolt, the official metro app' },
    ],
  },
} as const satisfies Record<string, KindConfig>;
export const PICK_KIND_KEYS = ['stay', 'restaurant', 'activity', 'nightlife', 'gem', 'trap', 'transport'] as const;
export type PickKind = keyof typeof PICK_KINDS;
export const kindConfig = (kind: PickKind): KindConfig => PICK_KINDS[kind];
export const PASS_CATEGORY = 'City passes';
export const FREE_CATEGORY = 'Free activities';
// The tab of a destination page where each kind of recommendation is shown.
export const KIND_TAB: Record<PickKind, string> = { stay: 'stay', restaurant: 'eat', activity: 'do', nightlife: 'nightlife', gem: 'gems', trap: 'tips', transport: 'transport' };

const bookingUrl = z.string().trim().max(600).refine((value) => { if (!value) return true; try { return new URL(value).protocol === 'https:'; } catch { return false; } }, 'Use a full booking link starting with https://');
export const pickSchema = z.object({
  id: z.string().uuid().optional(),
  kind: z.enum(PICK_KIND_KEYS),
  // Every recommendation belongs to one destination; country and city names are never retyped.
  destination_id: z.string().uuid('Choose the destination.'),
  category: z.string().min(1, 'Choose a group.').max(80),
  tags: z.array(z.string().max(40)).max(6),
  name: z.string().trim().min(1, 'Add the name.').max(160),
  area: z.string().trim().max(160),
  summary: z.string().max(3000),
  price: z.number().min(0).max(100000).nullable(),
  currency: z.string().regex(/^[A-Z]{3}$/, 'Use a 3-letter currency such as EUR.'),
  price_estimated: z.boolean(),
  rating: z.number().min(1).max(5).nullable(),
  source: z.enum(['personal', 'researched']),
  experience: z.string().max(5000),
  provider: z.string().trim().max(120),
  booking_url: bookingUrl,
  website: bookingUrl,
  address: z.string().trim().max(300),
  latitude: z.number().min(-90, 'Latitude is between -90 and 90.').max(90, 'Latitude is between -90 and 90.').nullable(),
  longitude: z.number().min(-180, 'Longitude is between -180 and 180.').max(180, 'Longitude is between -180 and 180.').nullable(),
  cover_image: z.string().max(300),
  verified_at: z.string().regex(/^(\d{4}-\d{2}-\d{2})?$/, 'Choose the date you last checked it.'),
  details: z.record(z.string().max(40), z.string().max(300)),
  published: z.boolean(),
  is_free: z.boolean(),
}).superRefine((pick, ctx) => {
  const config = kindConfig(pick.kind);
  if (!config.categories.includes(pick.category)) ctx.addIssue({ code: 'custom', message: 'Choose a group from the list.', path: ['category'] });
  if (pick.tags.some((tag) => !config.tags.includes(tag))) ctx.addIssue({ code: 'custom', message: 'Choose labels from the list.', path: ['tags'] });
});
export type PickInput = z.infer<typeof pickSchema>;
export type Pick = Omit<PickInput, 'id'> & { id: string; city: string; country: string; destination_slug: string; country_slug: string; image: string };
export const blankPick = (kind: PickKind): PickInput => ({ kind, destination_id: '', address: '', website: '', latitude: null, longitude: null, cover_image: '', verified_at: '', category: '', tags: [], name: '', area: '', summary: '', price: null, currency: 'EUR', price_estimated: true, rating: null, source: 'researched', experience: '', provider: '', booking_url: '', details: {}, published: false, is_free: false });

export const pickSearchSchema = z.object({ city: z.string().optional(), country: z.string().optional(), category: z.string().optional(), type: z.string().optional(), budget: z.string().optional(), rating: z.string().optional(), tag: z.string().optional() });
export type PickSearch = z.infer<typeof pickSearchSchema>;

// A price is only ever shown as the owner entered it; estimates are marked, and a missing price is said to be missing.
export function priceLabel(pick: Pick_<'price' | 'currency' | 'price_estimated' | 'category'>, unit: string): string {
  if (pick.price === null) return pick.category === FREE_CATEGORY ? 'Free' : 'Price not listed';
  if (pick.price === 0) return 'Free';
  let amount: string;
  try { amount = new Intl.NumberFormat('en-GB', { style: 'currency', currency: pick.currency, maximumFractionDigits: Number.isInteger(pick.price) ? 0 : 2 }).format(pick.price); } catch { amount = `${pick.price} ${pick.currency}`; }
  return `${pick.price_estimated ? 'About ' : ''}${amount}${unit ? ` ${unit}` : ''}${pick.price_estimated ? ' (estimated)' : ''}`;
}
type Pick_<K extends keyof Pick> = { [P in K]: Pick[P] };

export function filterPicks<T extends Pick_<'city' | 'country' | 'category' | 'price' | 'rating' | 'tags' | 'details'>>(picks: T[], search: PickSearch): T[] {
  const budget = Number(search.budget);
  const rating = Number(search.rating);
  const city = search.city?.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase();
  const country = search.country?.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase();
  return picks.filter((p) => (!country || p.country.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase() === country) && (!city || p.city.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase().includes(city))
    && (!search.category || p.category === search.category)
    && (!search.type || p.details['stay_type'] === search.type)
    && (!search.tag || p.tags.includes(search.tag))
    // A budget or rating filter only keeps picks whose price or rating is actually known.
    && (!(budget > 0) || (p.price !== null && p.price <= budget))
    && (!(rating > 0) || (p.rating !== null && p.rating >= rating)));
}
// Value first: the best-rated picks lead, and price only decides between equally rated ones.
export function sortByValue<T extends Pick_<'price' | 'rating'>>(picks: T[]): T[] {
  return [...picks].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0) || (a.price ?? Infinity) - (b.price ?? Infinity));
}

// Is the city pass cheaper than single tickets for the chosen activities? Activities without a known price are left out and counted.
export function passComparison(pass: { name: string; price: number }, chosen: { price: number | null; passName: string }[]) {
  const priced = chosen.filter((c): c is { price: number; passName: string } => c.price !== null);
  const same = (name: string) => name.trim().toLowerCase() === pass.name.trim().toLowerCase();
  const individualTotal = priced.reduce((sum, c) => sum + c.price, 0);
  const notCovered = priced.filter((c) => !same(c.passName)).reduce((sum, c) => sum + c.price, 0);
  const withPassTotal = pass.price + notCovered;
  const saving = Math.round((individualTotal - withPassTotal) * 100) / 100;
  return { individualTotal, withPassTotal, saving, covered: priced.filter((c) => same(c.passName)).length, unknownPrices: chosen.length - priced.length, verdict: saving > 0 ? 'pass' as const : saving < 0 ? 'tickets' as const : 'same' as const };
}
