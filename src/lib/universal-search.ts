export type Place = { slug: string; name: string; flag: string; destinations: { slug: string; name: string }[] };
export type PlaceMatch = { key: string; label: string; note: string; country: string; destination: string };
export type SearchCategory = 'all' | 'flights' | 'stays' | 'activities' | 'restaurants' | 'nightlife' | 'transport' | 'guides';

const CATEGORY_HINTS: { category: Exclude<SearchCategory, 'all'>; terms: string[] }[] = [
  { category: 'flights', terms: ['flights', 'flight', 'airfare', 'airline', 'plane tickets'] },
  { category: 'stays', terms: ['accommodation', 'accommodations', 'hotels', 'hotel', 'hostels', 'hostel', 'lodging', 'stays', 'stay', 'rooms'] },
  { category: 'activities', terms: ['things to do', 'activities', 'activity', 'experiences', 'experience', 'excursions', 'tours', 'tour', 'tickets', 'attractions'] },
  { category: 'restaurants', terms: ['restaurants', 'restaurant', 'food', 'dining', 'brunch', 'cafes', 'cafe', 'coffee'] },
  { category: 'nightlife', terms: ['nightlife', 'clubs', 'club', 'bars', 'bar', 'parties', 'party', 'discos'] },
  { category: 'transport', terms: ['car rental', 'car hire', 'transfers', 'transfer', 'transport', 'trains', 'train', 'buses', 'bus', 'ferries', 'ferry'] },
  { category: 'guides', terms: ['travel tips', 'guides', 'guide', 'stories', 'city guide'] },
];

function normalizeSearchText(value: string) {
  return value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
}

export function inferSearchCategory(query: string): { category: SearchCategory; location: string } {
  const normalized = normalizeSearchText(query);
  if (!normalized) return { category: 'all', location: '' };
  for (const hint of CATEGORY_HINTS) {
    const term = hint.terms.find((candidate) =>
      normalized === candidate || normalized.startsWith(candidate + ' ') || normalized.endsWith(' ' + candidate) || normalized.includes(' ' + candidate + ' ')
    );
    if (term) {
      const location = normalized
        .replace(term, ' ')
        .split(' ').filter((word) => !['in', 'to', 'near', 'at', 'for', 'around'].includes(word)).join(' ')
        .replace(/\\s+/g, ' ')
        .trim();
      return { category: hint.category, location };
    }
  }
  return { category: 'all', location: query.trim() };
}

// Only return places that exist in the published country catalogue.
export function searchPlaces(countries: Place[], query: string): PlaceMatch[] {
  const q = normalizeSearchText(query);
  if (!q) return [];
  const all: PlaceMatch[] = countries.flatMap((country) => [
    { key: country.slug, label: `${country.flag} ${country.name}`.trim(), note: 'Country', country: country.slug, destination: '' },
    ...country.destinations.map((destination) => ({ key: `${country.slug}/${destination.slug}`, label: destination.name, note: country.name, country: country.slug, destination: destination.slug })),
  ]);
  const clean = (value: string) => normalizeSearchText(value.replace(/^[^a-z0-9]+/i, ''));
  const starts = all.filter((match) => clean(match.label).startsWith(q));
  const contains = all.filter((match) => !starts.includes(match) && clean(match.label).includes(q));
  return [...starts, ...contains].slice(0, 6);
}
