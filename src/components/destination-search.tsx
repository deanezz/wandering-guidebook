import { Link, useNavigate } from '@tanstack/react-router';
import { useState, type FormEvent } from 'react';
import { ArrowRight, MapPin, Search } from 'lucide-react';
import { inferSearchCategory, searchPlaces, type PlaceMatch, type Place, type SearchCategory } from '@/lib/universal-search';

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

  const openPlace = (match: PlaceMatch) => match.destination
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
      <input id="elsewhere-destination-search" aria-label="Search destinations and travel" aria-autocomplete="list" aria-controls="elsewhere-search-suggestions" aria-expanded={Boolean(query.trim())} placeholder="Try Lisbon, hotels in Rome, or flights to Tokyo" value={query} onChange={(event) => setQuery(event.target.value)} autoComplete="off" maxLength={100}/>
      <label className="universal-search-category"><span className="sr-only">Travel category</span><select aria-label="Travel category" value={category} onChange={(event) => setCategory(event.target.value as SearchCategory)}>{categoryOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
      <button type="submit">{actionLabel} <ArrowRight size={15}/></button>
    </form>
    {query.trim() && <div id="elsewhere-search-suggestions" className="place-results" role="listbox" aria-label="Search suggestions">
      {matches.length > 0 && <div className="universal-search-results-label"><MapPin size={13}/> Matching destinations</div>}
      {matches.map((match) => match.destination
        ? <Link key={match.key} to="/destinations/$country/$destination" params={{ country: match.country, destination: match.destination }} onClick={() => setQuery('')} role="option" aria-selected={false}>{match.label}<small>{match.note}</small></Link>
        : <Link key={match.key} to="/destinations/$country" params={{ country: match.country }} onClick={() => setQuery('')} role="option" aria-selected={false}>{match.label}<small>{match.note}</small></Link>)}
      {effectiveCategory !== 'all' && <button type="button" className="universal-search-submit" onClick={() => openCategory()}>{actionLabel}{locationQuery ? ` in ${locationQuery}` : ''} <ArrowRight size={14}/></button>}
      {!matches.length && effectiveCategory === 'all' && <p>No matching destination yet. <Link to="/destinations" className="text-link">Browse all destinations</Link></p>}
    </div>}
  </div>;
}
