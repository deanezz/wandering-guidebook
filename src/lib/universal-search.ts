export type Place = { slug: string; name: string; flag: string; destinations: { slug: string; name: string }[] };
export type PlaceMatch = { key: string; label: string; note: string; country: string; destination: string };
export type SearchCategory = 'all' | 'flights' | 'stays' | 'activities' | 'restaurants' | 'nightlife' | 'transport' | 'guides';

const CATEGORY_HINTS: { category: Exclude<SearchCategory, 'all'>; terms: string[] }[] = [
  { category: 'flights', terms: ['flights', 'flight', 'airfare', 'airline'] },
  { category: 'stays', terms: ['hotels', 'hotel', 'hostels', 'hostel', 'accommodation', 'stays', 'stay'] },
  { category: 'activities', terms: ['activities', 'activity', 'tours', 'tour', 'tickets', 'attractions', 'things to do'] },
  { category: 'restaurants', terms: ['restaurants', 'restaurant', 'food', 'dining', 'brunch'] },
  { category: 'nightlife', terms: ['nightlife', 'clubs', 'club', 'bars', 'bar', 'parties', 'party'] },
  { category: 'transport', terms: ['transport', 'trains', 'train', 'buses', 'bus', 'transfers', 'transfer', 'car rental', 'ferry'] },
  { category: 'guides', terms: ['guides', 'guide', 'stories', 'travel tips'] },
];

export function inferSearchCategory(query: string): { category: SearchCategory; location: string } {
  const normalized = query.trim().toLowerCase();
  const padded = ` ${normalized} `;
  for (const hint of CATEGORY_HINTS) {
    const term = hint.terms.find((candidate) => padded.includes(` ${candidate} `));
    if (term) {
      const location = normalized.replace(term, ' ').replace(/\b(in|to|near|at|for)\b/g, ' ').replace(/\s+/g, ' ').trim();
      return { category: hint.category, location };
    }
  }
  return { category: 'all', location: query.trim() };
}

// Only return places that exist in the published country catalogue.
export function searchPlaces(countries: Place[], query: string): PlaceMatch[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const all: PlaceMatch[] = countries.flatMap((country) => [
    { key: country.slug, label: `${country.flag} ${country.name}`.trim(), note: 'Country', country: country.slug, destination: '' },
    ...country.destinations.map((destination) => ({ key: `${country.slug}/${destination.slug}`, label: destination.name, note: country.name, country: country.slug, destination: destination.slug })),
  ]);
  const clean = (value: string) => value.toLowerCase().replace(/^[^a-z0-9]+/, '');
  const starts = all.filter((match) => clean(match.label).startsWith(q));
  const contains = all.filter((match) => !starts.includes(match) && clean(match.label).includes(q));
  return [...starts, ...contains].slice(0, 6);
}
