import { Link, useNavigate } from '@tanstack/react-router';
import { useState, type FormEvent } from 'react';
import { ArrowRight, MapPin, Search } from 'lucide-react';

type Place = { slug: string; name: string; flag: string; destinations: { slug: string; name: string }[] };
type Match = { key: string; label: string; note: string; country: string; destination: string };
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

// Search only destinations that exist in the published country catalogue.
export function searchPlaces(countries: Place[], query: string): Match[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const all: Match[] = countries.flatMap((country) => [
    { key: country.slug, label: `${country.flag} ${country.name}`.trim(), note: 'Country', country: country.slug, destination: '' },
    ...country.destinations.map((destination) => ({ key: `${country.slug}/${destination.slug}`, label: destination.name, note: country.name, country: country.slug, destination: destination.slug })),
  ]);
  const clean = (value: string) => value.toLowerCase().replace(/^[^a-z0-9]+/, '');
  const starts = all.filter((match) => clean(match.label).startsWith(q));
  const contains = all.filter((match) => !starts.includes(match) && clean(match.label).includes(q));
  return [...starts, ...contains].slice(0, 6);
}

const categoryOptions: { value: SearchCategory; label: string }[] = [
  { value: 'all', label: 'Everything' },
  { value: 'flights', label: 'Flights' },
  { value: 'stays', label: 'Hotels & stays' },
  { value: 'activities', label: 'Activities & tickets' },
  { value: 'restaurants', label: 'Restaurants & food' },
  { value: 'nightlife', label: 'Nightlife & events' },
  { value: 'transport', label: 'Trains, buses & transfers' },
  { value: 'guides', label: 'Guides & inspiration' },
];

export function DestinationSearch({ countries }: { countries: Place[] }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<SearchCategory>('all');
  const navigate = useNavigate();
  const inferred = inferSearchCategory(query);
  const effectiveCategory = category === 'all' ? inferred.category : category;
  const locationQuery = category === 'all' ? inferred.location : query.trim();
  const matches = searchPlaces(countries, locationQuery);

  const openPlace = (match: Match) => match.destination
    ? navigate({ to: '/destinations/$country/$destination', params: { country: match.country, destination: match.destination } })
    : navigate({ to: '/destinations/$country', params: { country: match.country } });

  function openCategory(event?: FormEvent) {
    event?.preventDefault();
    const city = locationQuery;
    switch (effectiveCategory) {
      case 'flights': void navigate({ to: '/flights' }); break;
      case 'stays': void navigate({ to: '/stays', search: city ? { city } : {} }); break;
      case 'activities': void navigate({ to: '/activities', search: city ? { city } : {} }); break;
      case 'restaurants': void navigate({ to: '/restaurants', search: city ? { city } : {} }); break;
      case 'nightlife': void navigate({ to: '/nightlife', search: city ? { city } : {} }); break;
      case 'transport': void navigate({ to: '/transport', search: city ? { city } : {} }); break;
      case 'guides': void navigate({ to: '/stories' }); break;
      default: {
        const first = matches[0];
        if (first) void openPlace(first);
        else void navigate({ to: '/destinations' });
      }
    }
  }

  const actionLabel = effectiveCategory === 'all' ? 'Explore'
    : effectiveCategory === 'stays' ? 'Find stays'
      : effectiveCategory === 'activities' ? 'Find activities'
        : effectiveCategory === 'restaurants' ? 'Find food'
          : effectiveCategory === 'nightlife' ? 'Explore nightlife'
            : effectiveCategory === 'transport' ? 'Find transport'
              : effectiveCategory === 'guides' ? 'Read guides' : 'Search flights';

  return <div className="place-search universal-search">
    <form role="search" onSubmit={openCategory}>
      <Search size={18} aria-hidden="true"/>
      <input aria-label="Search destinations and travel" placeholder="Try Lisbon, hotels in Rome, or flights to Tokyo" value={query} onChange={(event) => setQuery(event.target.value)} autoComplete="off" maxLength={100}/>
      <label className="universal-search-category"><span className="sr-only">Travel category</span><select aria-label="Travel category" value={category} onChange={(event) => setCategory(event.target.value as SearchCategory)}>{categoryOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
      <button type="submit">{actionLabel} <ArrowRight size={15}/></button>
    </form>
    {query.trim() && <div className="place-results" aria-label="Search suggestions">
      {matches.length > 0 && <div className="universal-search-results-label"><MapPin size={13}/> Matching destinations</div>}
      {matches.map((match) => match.destination
        ? <Link key={match.key} to="/destinations/$country/$destination" params={{ country: match.country, destination: match.destination }} onClick={() => setQuery('')}>{match.label}<small>{match.note}</small></Link>
        : <Link key={match.key} to="/destinations/$country" params={{ country: match.country }} onClick={() => setQuery('')}>{match.label}<small>{match.note}</small></Link>)}
      {effectiveCategory !== 'all' && <button type="button" className="universal-search-submit" onClick={() => openCategory()}>{actionLabel}{locationQuery ? ` in ${locationQuery}` : ''} <ArrowRight size={14}/></button>}
      {!matches.length && effectiveCategory === 'all' && <p>No matching destination yet. <Link to="/destinations" className="text-link">Browse all destinations</Link></p>}
    </div>}
  </div>;
}
