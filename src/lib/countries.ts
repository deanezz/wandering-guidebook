import { z } from 'zod';

// Countries live in the database so the owner can add more; these are the fixed choices they pick from.
export const COUNTRIES_TRAVELLED = 25;
export const CONTINENTS = ['Europe', 'Asia', 'Africa', 'North America', 'South America', 'Oceania'] as const;
export const TRAVEL_STYLES = ['Beach holidays', 'City breaks', 'Adventure', 'Nightlife', 'Budget travel', 'Luxury travel', 'Couples', 'Solo travel', 'Group travel'] as const;

export type Country = { id: string; slug: string; name: string; continent: string; overview: string; best_time: string; cities: string[]; styles: string[]; published: boolean };
export type CountryCard = Pick<Country, 'slug' | 'name' | 'continent' | 'styles'> & { guides: number; image: string };
type Listed = { country: string; region: string; image: string };

export const countrySlug = (name: string) => name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const sameCountry = (a: string, b: string) => countrySlug(a) === countrySlug(b);

export const countrySchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2, 'Add the country name.').max(80),
  continent: z.enum(CONTINENTS),
  overview: z.string().max(4000),
  best_time: z.string().max(1000),
  cities: z.array(z.string().trim().min(1).max(80)).max(40),
  styles: z.array(z.enum(TRAVEL_STYLES)).max(TRAVEL_STYLES.length),
  published: z.boolean(),
});
export type CountryInput = z.infer<typeof countrySchema>;

// The club's countries with how many guides each has; countries with guides come first.
// A published guide from a country not yet in the list still gets a card.
export function countryCards(countries: Pick<Country, 'slug' | 'name' | 'continent' | 'styles'>[], posts: Listed[]): CountryCard[] {
  const cards = new Map<string, CountryCard>(countries.map((c) => [c.slug, { slug: c.slug, name: c.name, continent: c.continent, styles: c.styles, guides: 0, image: '' }]));
  for (const post of posts) {
    const name = post.country.trim();
    if (!name || name === 'Everywhere') continue;
    const slug = countrySlug(name);
    const card = cards.get(slug) ?? { slug, name, continent: post.region, styles: [], guides: 0, image: '' };
    card.guides += 1;
    if (!card.image) card.image = post.image;
    cards.set(slug, card);
  }
  return Array.from(cards.values()).sort((a, b) => Number(b.guides > 0) - Number(a.guides > 0));
}
export function filterCountries(cards: CountryCard[], search: { continent?: string | undefined; style?: string | undefined }): CountryCard[] {
  return cards.filter((c) => (!search.continent || c.continent === search.continent) && (!search.style || c.styles.includes(search.style)));
}
// The cities of a country: the ones the owner listed plus any city a guide or recommendation names.
export function countryCities(listed: string[], fromContent: string[]): string[] {
  const seen = new Map<string, string>();
  for (const city of [...listed, ...fromContent]) { const name = city.trim(); if (name && !seen.has(name.toLowerCase())) seen.set(name.toLowerCase(), name); }
  return Array.from(seen.values());
}
