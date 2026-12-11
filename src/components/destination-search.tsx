import { Link, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { Search } from 'lucide-react';

type Place = { slug: string; name: string; flag: string; destinations: { slug: string; name: string }[] };
type Match = { key: string; label: string; note: string; country: string; destination: string };

// Finds a country or one of its destinations by name; only places that exist in the club are offered.
export function searchPlaces(countries: Place[], query: string): Match[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const all: Match[] = countries.flatMap((c) => [
    { key: c.slug, label: `${c.flag} ${c.name}`.trim(), note: 'Country', country: c.slug, destination: '' },
    ...c.destinations.map((d) => ({ key: `${c.slug}/${d.slug}`, label: d.name, note: c.name, country: c.slug, destination: d.slug })),
  ]);
  const starts = all.filter((m) => m.label.toLowerCase().replace(/^[^a-z0-9]+/, '').startsWith(q));
  const contains = all.filter((m) => !starts.includes(m) && m.label.toLowerCase().includes(q));
  return [...starts, ...contains].slice(0, 6);
}

export function DestinationSearch({ countries }: { countries: Place[] }) {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const matches = searchPlaces(countries, query);
  const open = (m: Match) => m.destination
    ? navigate({ to: '/destinations/$country/$destination', params: { country: m.country, destination: m.destination } })
    : navigate({ to: '/destinations/$country', params: { country: m.country } });
  return <div className="place-search">
    <form role="search" onSubmit={(e) => { e.preventDefault(); const first = matches[0]; if (first) void open(first); else void navigate({ to: '/destinations' }); }}>
      <Search size={18}/>
      <input aria-label="Search destinations" placeholder="Where do you want to go?" value={query} onChange={(e) => setQuery(e.target.value)} autoComplete="off"/>
      <button type="submit">Search</button>
    </form>
    {query.trim() && <div className="place-results" aria-label="Matching destinations">
      {matches.length ? matches.map((m) => m.destination
        ? <Link key={m.key} to="/destinations/$country/$destination" params={{ country: m.country, destination: m.destination }}>{m.label}<small>{m.note}</small></Link>
        : <Link key={m.key} to="/destinations/$country" params={{ country: m.country }}>{m.label}<small>{m.note}</small></Link>)
        : <p>No destination with that name yet. <Link to="/destinations" className="text-link">See all destinations</Link></p>}
    </div>}
  </div>;
}
