import { z } from 'zod';

// Countries live in the database so the owner can add more; these are the fixed choices they pick from.
export const COUNTRIES_TRAVELLED = 25;
export const CONTINENTS = ['Europe', 'Asia', 'Africa', 'North America', 'South America', 'Oceania'] as const;
export const TRAVEL_STYLES = ['Beach holidays', 'City breaks', 'Adventure', 'Nightlife', 'Budget travel', 'Luxury travel', 'Couples', 'Solo travel', 'Group travel'] as const;

export const DESTINATION_TYPES = ['city', 'island', 'region'] as const;
export const DESTINATION_TYPE_LABEL: Record<(typeof DESTINATION_TYPES)[number], string> = { city: 'City', island: 'Island', region: 'Region' };

export type DestinationSummary = { slug: string; name: string; destination_type: string; image: string };
export type Country = { id: string; slug: string; name: string; continent: string; overview: string; best_time: string; styles: string[]; published: boolean; country_code: string; flag: string; image: string; destinations: DestinationSummary[] };
export type CountryCard = Pick<Country, 'slug' | 'name' | 'continent' | 'styles'> & { guides: number; image: string; flag: string; destinations: number };
type Listed = { country: string; region: string; image: string };
type CardSource = Pick<Country, 'slug' | 'name' | 'continent' | 'styles'> & { image?: string; flag?: string; destinations?: unknown[] };

export const countrySlug = (name: string) => name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const sameCountry = (a: string, b: string) => countrySlug(a) === countrySlug(b);

// The flag for a 2-letter country code, or '' when there is no valid code.
export function flagFromCode(code: string): string {
  return /^[A-Za-z]{2}$/.test(code) ? String.fromCodePoint(...[...code.toUpperCase()].map((letter) => 0x1f1e6 + letter.charCodeAt(0) - 65)) : '';
}
// A cover photo must be one the owner uploaded to their own folder (or none).
export const ownsCover = (userId: string, path: string) => path === '' || (path.startsWith(`${userId}/`) && !path.includes('..'));

const cover = z.string().max(300);
export const countrySchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2, 'Add the country name.').max(80),
  country_code: z.string().trim().toUpperCase().regex(/^([A-Z]{2})?$/, 'Use the 2-letter country code, such as PT for Portugal.'),
  continent: z.enum(CONTINENTS),
  overview: z.string().max(4000),
  best_time: z.string().max(1000),
  cover_image: cover,
  styles: z.array(z.enum(TRAVEL_STYLES)).max(TRAVEL_STYLES.length),
  published: z.boolean(),
});
export type CountryInput = z.infer<typeof countrySchema>;

// A destination always belongs to one country and is a city, an island or a region.
export const destinationSchema = z.object({
  id: z.string().uuid().optional(),
  country_id: z.string().uuid(),
  name: z.string().trim().min(2, 'Add the destination name.').max(80),
  destination_type: z.enum(DESTINATION_TYPES),
  description: z.string().max(4000),
  cover_image: cover,
  best_time_to_visit: z.string().max(1000),
  average_daily_budget: z.number().min(0, 'A daily budget cannot be negative.').max(100000).nullable(),
  currency: z.string().trim().toUpperCase().regex(/^[A-Z]{3}$/, 'Use a 3-letter currency code, such as EUR.'),
  published: z.boolean(),
});
export type DestinationInput = z.infer<typeof destinationSchema>;

// The club's countries with how many guides each has; countries with guides come first.
// A published guide from a country not yet in the list still gets a card.
export function countryCards(countries: CardSource[], posts: Listed[]): CountryCard[] {
  const cards = new Map<string, CountryCard>(countries.map((c) => [c.slug, { slug: c.slug, name: c.name, continent: c.continent, styles: c.styles, guides: 0, image: c.image ?? '', flag: c.flag ?? '', destinations: c.destinations?.length ?? 0 }]));
  for (const post of posts) {
    const name = post.country.trim();
    if (!name || name === 'Everywhere') continue;
    const slug = countrySlug(name);
    const card = cards.get(slug) ?? { slug, name, continent: post.region, styles: [], guides: 0, image: '', flag: '', destinations: 0 };
    card.guides += 1;
    if (!card.image) card.image = post.image;
    cards.set(slug, card);
  }
  return Array.from(cards.values()).sort((a, b) => Number(b.guides > 0) - Number(a.guides > 0));
}
export function filterCountries(cards: CountryCard[], search: { continent?: string | undefined; style?: string | undefined }): CountryCard[] {
  return cards.filter((c) => (!search.continent || c.continent === search.continent) && (!search.style || c.styles.includes(search.style)));
}
// The places of a country: its destinations plus any city a guide or recommendation names.
export function countryCities(listed: string[], fromContent: string[]): string[] {
  const seen = new Map<string, string>();
  for (const city of [...listed, ...fromContent]) { const name = city.trim(); if (name && !seen.has(name.toLowerCase())) seen.set(name.toLowerCase(), name); }
  return Array.from(seen.values());
}
