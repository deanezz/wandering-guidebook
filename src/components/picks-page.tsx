import { Link } from '@tanstack/react-router';
import { useQuery, useSuspenseQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useState } from 'react';
import './unified-search.css';
import { PicksResultsMap } from '@/components/picks-results-map';
import { AddToTripButton } from '@/components/add-to-trip-button';
import { ArrowUpRight, Crown, Lock, MapPin, Star, Search, LayoutGrid, List, Map as MapIcon } from 'lucide-react';
import { useSession } from '@/hooks/use-session';
import { listPicks } from '@/lib/picks.functions';
import { freePicksOptions, pickCountsOptions } from '@/lib/post-queries';
import { sameCountry } from '@/lib/countries';
import { SaveButton } from '@/components/save-button';
import { FREE_CATEGORY, PASS_CATEGORY, filterPicks, kindConfig, passComparison, priceLabel, sortByValue, type Pick, type PickKind, type PickSearch } from '@/lib/picks';

const COPY: Record<PickKind, { eyebrow: string; title: string; intro: string; empty: string }> = {
  restaurant: { eyebrow: 'Eat & drink', title: 'Where the food is actually good.', intro: 'Local restaurants, cheap eats, street food, brunch spots and special-occasion tables — including the best food experiences under €20.', empty: 'The first restaurant recommendations are being added.' },
  transport: { eyebrow: 'Getting around', title: 'The cheapest practical way to get there.', intro: 'Airport transfers, public transport, trains, taxis, rentals and ferries — with approximate prices, journey times and the mistakes to avoid.', empty: 'The first transport tips are being added.' },
  stay: { eyebrow: 'Where to stay', title: 'Stays chosen for value, not just price.', intro: 'Carefully selected accommodation for every destination — budget finds, boutique hotels, social hostels and luxury that is worth the money.', empty: 'The first accommodation recommendations are being added.' },
  activity: { eyebrow: 'Things to do', title: 'Tickets, passes and experiences worth it.', intro: 'The best attractions, skip-the-line tickets, city passes, excursions and free things to do — with a check on whether a city pass really saves money.', empty: 'The first activities and tickets are being added.' },
  gem: { eyebrow: 'Hidden gems', title: 'The places most visitors never find.', intro: 'Lesser-known destinations, restaurants, beaches, viewpoints, neighbourhoods and experiences — never the ordinary tourist attractions. Explore every published recommendation for free.', empty: 'The first hidden gems are being added.' },
  trap: { eyebrow: 'Travel mistakes & tourist traps', title: 'Spend smarter. Skip the traps.', intro: 'Honest advice on overpriced attractions, poor-value restaurants, transport and booking mistakes, common scams — and the lessons learned the hard way, with the smarter alternative each time.', empty: 'The first pieces of advice are being added.' },
  nightlife: { eyebrow: 'After dark', title: 'Where the night actually happens.', intro: 'Clubs, beach clubs, rooftop bars, pool and beach parties, festivals, pub crawls and the best places to meet people — with honest recommendations.', empty: 'The first nightlife venues are being added.' },
};
const SOURCE = { personal: 'Personal experience', researched: 'Researched recommendation' } as const;
const CATEGORY_GUIDANCE: Record<PickKind, Record<string, string>> = {
  stay: { 'Best budget accommodation': 'Affordable, clean places that keep the essentials covered.', 'Best value-for-money hotels': 'Comfort, location and service balanced against the nightly cost.', 'Best boutique hotels': 'Smaller characterful stays with thoughtful design and personal service.', 'Best luxury worth the money': 'Special stays where the experience justifies the premium.', 'Best hostels & social accommodation': 'Sociable, well-located options for meeting fellow travellers.', 'Best for couples': 'Relaxed, romantic bases suited to a getaway for two.', 'Best for groups': 'Practical stays with room, shared spaces and convenient access.' },
  restaurant: { 'Best local restaurants': 'Neighbourhood favourites serving the food locals return for.', 'Cheap eats': 'Filling, good-value meals that make your travel budget go further.', 'Street food': 'Markets, stalls and casual counters for quick local flavours.', 'Traditional dishes': 'Regional specialities and the best ways to try them.', 'Breakfast & brunch': 'Coffee, bakeries and relaxed starts to the day.', 'Romantic restaurants': 'Atmospheric tables for date nights and special occasions.', 'Beachfront restaurants': 'Seaside dining, from simple lunches to sunset dinners.', 'Rooftop dining': 'Restaurants and terraces with memorable city views.', 'Vegetarian & vegan': 'Plant-forward menus and reliable meat-free options.', 'Best Food Experiences Under €20': 'Affordable local dishes and food stops for a modest budget.' },
  activity: { 'Best attractions': 'Landmarks and sights that are genuinely worth making time for.', 'Skip-the-line tickets': 'Timed entry and advance tickets that can reduce waiting.', 'City passes': 'Pass options to compare against the cost of individual tickets.', 'Museums & cultural experiences': 'Museums, galleries and ways to understand local culture.', 'Boat trips & excursions': 'Coastal cruises, scenic journeys and trips beyond the centre.', 'Adventure activities': 'Outdoor experiences for active and adventurous days.', 'Unique local experiences': 'Hands-on activities rooted in the destination.', 'Free activities': 'Walks, viewpoints, public spaces and experiences that cost nothing.', 'Best value for money': 'Experiences where quality, duration and price make sense together.' },
  nightlife: { 'Best clubs': 'Dance floors, music styles, entry tips and what to expect.', 'Beach clubs': 'Seaside venues for daytime lounging and evening atmosphere.', 'Rooftop bars': 'Drinks and city views, with atmosphere and practical details.', 'Pool parties': 'Day parties with music, pool access and entry information.', 'Beach parties': 'Open-air events and parties by the water.', 'Festivals & events': 'Seasonal festivals, concerts and dates worth planning around.', 'Pub crawls': 'Organised nights out and sociable ways to explore local bars.', 'Social hostels & meeting places': 'Welcoming places to meet other travellers.', 'Unique nightlife experiences': 'Distinctive late-night experiences beyond the usual club list.' },
  gem: { 'Lesser-known destinations': 'Smaller towns and overlooked corners worth a detour.', 'Restaurants': 'Under-the-radar places to eat beyond tourist streets.', 'Beaches': 'Quieter coves, swimming spots and less-crowded stretches of coast.', 'Viewpoints': 'Scenic overlooks and memorable places to watch the light change.', 'Neighbourhoods': 'Local areas to wander and experience everyday life.', 'Experiences': 'Unusual local activities away from the crowds.' },
  trap: { 'Overpriced tourist attractions': 'Spot poor-value sights and consider better alternatives.', 'Poor-value restaurants': 'Recognise tourist-menu warning signs and find better meals.', 'Expensive transport mistakes': 'Avoid unnecessary fares, surcharges and inconvenient routes.', 'Unnecessary tickets & passes': 'Check whether a pass really saves money for your plans.', 'Areas to be cautious in': 'Practical awareness about location, timing and belongings.', 'Common scams': 'Understand common approaches and how to respond calmly.', 'Booking mistakes': 'Check cancellation terms, hidden fees and details before paying.', 'Things I wish I had known': 'Useful lessons that make a first visit easier.', 'Lessons I Learned the Hard Way': 'Honest takeaways and the smarter choice next time.' },
  transport: { 'Airport transfers': 'Compare public transport, shuttles, taxis and private transfers.', 'Public transport': 'Understand local networks, tickets, passes and service hours.', 'Metro & bus': 'Useful routes, ticket options and tips for getting around town.', 'Train connections': 'Rail routes, station changes and practical connection advice.', 'Taxi & ride-hailing': 'When taxis or ride-hailing make sense and what to check first.', 'Car rentals': 'Rental considerations, insurance, deposits and collection tips.', 'Scooter rentals': 'Local rules, safety checks and when a scooter is practical.', 'Ferry connections': 'Routes, ports, seasonal timetables and booking considerations.', 'Intercity transport': 'Compare practical ways to travel between destinations.', 'Common transport mistakes': 'Avoid missed connections, unsuitable tickets and surprise costs.' },
};
const categoryGuidance = (kind: PickKind, category: string) => CATEGORY_GUIDANCE[kind][category] ?? 'Practical recommendations, what to expect and tips to help you choose.';

const clean = (search: PickSearch): PickSearch => Object.fromEntries(Object.entries(search).filter(([, value]) => value)) as PickSearch;

export type PicksPlace = { id: string; name: string; country: string };

export function PicksPage({ kind, search, onSearch }: { kind: PickKind; search: PickSearch; onSearch: (next: PickSearch) => void }) {
  const copy = COPY[kind];
  return <main className={`page-container picks picks-${kind}`}>
    <section className="picks-hero"><div className="eyebrow">{copy.eyebrow}</div><h1>{copy.title}</h1><p>{copy.intro}</p></section>
    <PicksContent kind={kind} search={search} onSearch={onSearch}/>
  </main>;
}

// The recommendations of one kind, for the whole club or for one destination (`place`).
export function PicksContent({ kind, search, onSearch, place }: { kind: PickKind; search: PickSearch; onSearch: (next: PickSearch) => void; place?: PicksPlace }) {
  const config = kindConfig(kind);
  const copy = COPY[kind];
  const { user, ready } = useSession();
  const load = useServerFn(listPicks);
  const { data: counts } = useSuspenseQuery(pickCountsOptions());
  const { data: allFree } = useSuspenseQuery(freePicksOptions(kind));
  const query = useQuery({ queryKey: ['picks', kind, user?.id ?? ''], queryFn: () => load({ data: { kind } }), enabled: ready && !!user, staleTime: 60000 });
  const here = (list: Pick[]) => (place ? list.filter((p) => p.destination_id === place.id) : list);
  const free = here(allFree);
  const mine = counts.filter((c) => c.kind === kind && (!place || (sameCountry(c.city, place.name) && sameCountry(c.country, place.country))));
  const total = mine.reduce((sum, c) => sum + c.picks, 0);
  const checking = !ready || (!!user && query.isPending);
  const change = (next: PickSearch) => onSearch(clean(next));
  if (query.data?.access) return <MemberPicks kind={kind} picks={here(query.data.picks)} search={search} onSearch={change} empty={place ? `Nothing for ${place.name} here yet` : copy.empty} fixed={!!place}/>;
  if (place && total === 0) return <div className="empty-state"><h2>Nothing for {place.name} here yet</h2><p>{copy.empty}</p></div>;
  const cities = new Set(mine.map((c) => c.city)).size;
  return <>
    {free.length > 0 && <section className="section" aria-label="Free preview"><div className="section-heading"><div><div className="eyebrow">Public recommendations</div><h2>Explore what’s available</h2></div></div><MemberPicks kind={kind} picks={free} search={search} onSearch={change} empty={copy.empty} fixed={!!place}/></section>}
    <section className="picks-preview" aria-label="What is inside">
      {config.categories.map((category) => { const n = mine.filter((c) => c.category === category).reduce((sum, c) => sum + c.picks, 0); return <article key={category} className="preview-tile"><Lock size={15}/><h3>{category}</h3><p>{categoryGuidance(kind, category)}</p><span>{n ? `${n} ${n === 1 ? 'recommendation' : 'recommendations'} published` : 'Guide category · recommendations being curated'}</span></article>; })}
    </section>
    <aside className="premium-guide locked" aria-label="Full recommendations">
      <div className="premium-badge"><Crown size={14}/>Full recommendations</div>
      <h2>{total ? `${total} ${total === 1 ? 'recommendation' : 'recommendations'} ${place ? `for ${place.name}` : `in ${cities} ${cities === 1 ? 'destination' : 'destinations'}`}` : copy.empty}</h2>
      <p>{user && query.data ? 'The complete published recommendation list is free during the beta. Sign in with a free account to see practical notes, source labels and direct booking links.' : 'The complete published recommendation list is free during the beta. Sign in with a free account to see practical notes, source labels and direct booking links. Personal experiences and researched recommendations are always labelled.'}</p>
      {checking ? <p role="status">Checking your access…</p> : query.isError ? <p role="alert" className="editor-error">Your access could not be checked. Please reload the page.</p> : user ? null : <Link to="/auth" search={{ next: "account" }} className="cta-button">Free account sign-in <ArrowUpRight size={16}/></Link>}
    </aside>
  </>;
}

function MemberPicks({ kind, picks, search, onSearch, empty, fixed = false }: { kind: PickKind; picks: Pick[]; search: PickSearch; onSearch: (next: PickSearch) => void; empty: string; fixed?: boolean }) {
  const config = kindConfig(kind);
  const [compare, setCompare] = useState<string[]>([]);
  const [keyword, setKeyword] = useState('');
  const [sort, setSort] = useState<'recommended' | 'price-low' | 'price-high' | 'rating'>('recommended');
  const [view, setView] = useState<'grid' | 'list' | 'map'>('grid');
  const cities = Array.from(new Set(picks.map((p) => p.city))).sort();
  const types = Array.from(new Set(picks.map((p) => p.details['stay_type']).filter((t): t is string => !!t))).sort();
  const filtered = filterPicks(picks, search).filter((p) => {
    const term = keyword.trim().toLocaleLowerCase();
    if (!term) return true;
    return [p.name, p.area, p.city, p.country, p.category, p.summary, ...p.tags].filter(Boolean).join(' ').toLocaleLowerCase().includes(term);
  });
  const shown = sort === 'recommended' ? sortByValue(filtered) : [...filtered].sort((a, b) => {
    if (sort === 'rating') return (b.rating ?? -1) - (a.rating ?? -1);
    if (sort === 'price-high') return (b.price ?? -1) - (a.price ?? -1);
    return (a.price ?? Infinity) - (b.price ?? Infinity);
  });
  const compared = picks.filter((p) => compare.includes(p.id));
  const set = (key: keyof PickSearch, value: string) => onSearch({ ...search, [key]: value });
  const toggle = (id: string) => setCompare((ids) => ids.includes(id) ? ids.filter((i) => i !== id) : ids.length < 3 ? [...ids, id] : ids);
  if (!picks.length) return <div className="empty-state"><h2>{empty}</h2><p>{categoryGuidance(kind, config.categories[0] ?? config.label)} Browse the category ideas above, or clear your filters to see all available recommendations.</p></div>;
  return <>
    <section className="unified-search-panel" aria-label="Search and browse travel recommendations">
      <div className="unified-search-heading"><div><div className="eyebrow">Explore & compare</div><h2>Find the right place for your trip.</h2></div><span className="unified-result-count">{shown.length} results</span></div>
      <label className="unified-keyword"><Search size={17}/><input type="search" value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="Search names, areas, descriptions…" aria-label="Search recommendations"/></label>
      <nav className="unified-category-nav" aria-label="Browse travel categories"><a href="/flights">Flights</a><a href="/stays">Stays</a><a href="/activities">Activities</a><a href="/restaurants">Restaurants</a><a href="/nightlife">Nightlife</a><a href="/transport">Transport</a><a href="/compare">Price comparison</a></nav>
    </section>
    <form className="picks-filters" aria-label="Filters" onSubmit={(e) => e.preventDefault()}>
      {!fixed && <label className="editor-label">Destination<input type="search" value={search.city ?? ''} onChange={(e) => set('city', e.target.value)} placeholder="Any destination" maxLength={80} list={`pick-cities-${kind}`}/><datalist id={`pick-cities-${kind}`}>{cities.map((c) => <option key={c} value={c}/>)}</datalist></label>}
      <label className="editor-label">Group<select value={search.category ?? ''} onChange={(e) => set('category', e.target.value)}><option value="">All groups</option>{config.categories.map((c) => <option key={c}>{c}</option>)}</select></label>
      {kind === 'stay' && <label className="editor-label">Accommodation type<select value={search.type ?? ''} onChange={(e) => set('type', e.target.value)}><option value="">Any type</option>{types.map((t) => <option key={t}>{t}</option>)}</select></label>}
      {config.tags.length > 0 && <label className="editor-label">Best for<select value={search.tag ?? ''} onChange={(e) => set('tag', e.target.value)}><option value="">Anything</option>{config.tags.map((t) => <option key={t}>{t}</option>)}</select></label>}
      <label className="editor-label">{kind === 'stay' ? 'Maximum per night' : 'Maximum budget'}<input type="number" min="1" max="100000" step="1" inputMode="numeric" value={search.budget ?? ''} onChange={(e) => set('budget', e.target.value)} placeholder="Any budget"/></label>
      <label className="editor-label">My rating<select value={search.rating ?? ''} onChange={(e) => set('rating', e.target.value)}><option value="">Any rating</option><option value="3">3 and up</option><option value="4">4 and up</option><option value="4.5">4.5 and up</option></select></label>
    </form>
    <div className="unified-results-toolbar"><p className="compare-note">{shown.length} of {picks.length} recommendations · prices are shown as entered and estimates are labelled. Availability is not live-verified unless explicitly stated.</p><div className="unified-results-actions"><label className="unified-sort">Sort <select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)}><option value="recommended">Recommended</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="rating">Highest rated</option></select></label><div className="unified-view-toggle" role="group" aria-label="Results layout"><button type="button" aria-pressed={view === "grid"} onClick={() => setView("grid")}><LayoutGrid size={16}/>Grid</button><button type="button" aria-pressed={view === "list"} onClick={() => setView("list")}><List size={16}/>List</button><button type="button" aria-pressed={view === "map"} onClick={() => setView("map")}><MapIcon size={16}/>Maps</button></div></div></div>
    {kind === 'activity' && <PassCheck picks={picks} city={search.city ?? ''}/>}
    {view === 'map' && <PicksResultsMap picks={shown}/>}
    {compared.length >= 2 && <section className="picks-compare" aria-label="Side-by-side comparison"><h2>Side by side</h2><div className="compare-scroll"><table><thead><tr><th scope="col">&nbsp;</th>{compared.map((p) => <th scope="col" key={p.id}>{p.name}</th>)}</tr></thead><tbody>
      <tr><th scope="row">{config.priceLabel}</th>{compared.map((p) => <td key={p.id}>{priceLabel(p, config.priceUnit)}</td>)}</tr>
      <tr><th scope="row">My rating</th>{compared.map((p) => <td key={p.id}>{p.rating === null ? 'Not rated' : `${p.rating} / 5`}</td>)}</tr>
      <tr><th scope="row">Based on</th>{compared.map((p) => <td key={p.id}>{SOURCE[p.source]}</td>)}</tr>
      <tr><th scope="row">{config.areaLabel}</th>{compared.map((p) => <td key={p.id}>{[p.area, p.city].filter(Boolean).join(', ')}</td>)}</tr>
      <tr><th scope="row">{config.summaryLabel}</th>{compared.map((p) => <td key={p.id}>{p.summary || '—'}</td>)}</tr>
      {config.details.map((d) => <tr key={d.key}><th scope="row">{d.label}</th>{compared.map((p) => <td key={p.id}>{p.details[d.key] || '—'}</td>)}</tr>)}
    </tbody></table></div><button type="button" className="text-link" onClick={() => setCompare([])}>Clear comparison</button></section>}
    {shown.length ? <div className="pick-location-groups">{Array.from(shown.reduce((groups, pick) => { const country = pick.country || 'Other destinations'; const city = pick.city || 'Other places'; const key = country + '::' + city; const group = groups.get(key) ?? { country, city, picks: [] as Pick[] }; group.picks.push(pick); groups.set(key, group); return groups; }, new Map<string, { country: string; city: string; picks: Pick[] }>()).values()).map((group) => <section className="pick-location-group" key={group.country + '::' + group.city}><header className="pick-location-heading"><div className="eyebrow">{group.country}</div><h2>{group.city}</h2></header><div className={'pick-grid unified-' + view}>{group.picks.map((p) => <article key={p.id} className="pick-card">
      {p.image && <img className="pick-photo" src={p.image} alt="" loading="lazy" width={640} height={420}/>}
      <header><div className="pick-tags"><span className="tag">{p.category}</span>{p.is_free && <span className="tag">Free preview</span>}{p.tags.map((t) => <span key={t} className="tag vivid">{t}</span>)}</div><h3>{p.name}</h3><p className="pick-place"><MapPin size={14}/>{[p.area, p.city, p.country].filter(Boolean).join(' · ')}</p></header>
      {view === "map" && (p.latitude === null || p.longitude === null) && <p className="unified-map-unavailable">Map location has not been supplied for this recommendation.</p>}
      {view !== 'map' && p.latitude !== null && p.longitude !== null && <div className="pick-map-preview">
        <iframe title={`Map showing ${p.name}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" src={`https://www.openstreetmap.org/export/embed.html?bbox=${p.longitude - 0.006}%2C${p.latitude - 0.004}%2C${p.longitude + 0.006}%2C${p.latitude + 0.004}&layer=mapnik&marker=${p.latitude}%2C${p.longitude}`} />
        <a href={`https://www.openstreetmap.org/?mlat=${p.latitude}&mlon=${p.longitude}#map=16/${p.latitude}/${p.longitude}`} target="_blank" rel="noopener noreferrer" className="text-link">Open map <ArrowUpRight size={14}/></a>
      </div>}
      <div className="pick-facts"><strong>{priceLabel(p, config.priceUnit)}</strong>{p.rating !== null && <span className="pick-rating"><Star size={14}/>My rating {p.rating} / 5</span>}</div>
      {p.summary && <p className="preserve-lines"><b>{config.summaryLabel}:</b> {p.summary}</p>}
      <dl>{config.details.map((d) => p.details[d.key] ? <div key={d.key}><dt>{d.label}</dt><dd>{p.details[d.key]}</dd></div> : null)}{p.provider && <div><dt>Recommended booking provider</dt><dd>{p.provider}</dd></div>}{p.address && <div><dt>Address</dt><dd>{p.address}</dd></div>}{p.website && <div><dt>Website</dt><dd><a className="text-link" href={p.website} target="_blank" rel="noopener noreferrer">Visit website</a></dd></div>}{p.verified_at && <div><dt>Last verified</dt><dd>{new Date(`${p.verified_at}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}</dd></div>}</dl>
      {p.experience && <blockquote className={`pick-note ${p.source}`}><span className={`source-tag ${p.source}`}>{SOURCE[p.source]}</span><p className="preserve-lines">{p.experience}</p></blockquote>}
      {!p.experience && <span className={`source-tag ${p.source}`}>{SOURCE[p.source]}</span>}
      <footer><SaveButton type={p.kind === 'activity' ? 'activity' : 'place'} id={p.id} name={p.name}/><AddToTripButton item={{ id: p.id, name: p.name, city: p.city, country: p.country, address: p.address, kind: p.kind, category: p.category, summary: p.summary }}/><Link className="text-link" to="/place/$kind/$id" params={{ kind: p.kind, id: p.id }}>View full details <ArrowUpRight size={14}/></Link><Link className="text-link" to="/destinations/$country/$destination" params={{ country: p.country_slug, destination: p.destination_slug }} search={{ tab: p.kind === "stay" ? "stay" : p.kind === "restaurant" ? "eat" : p.kind === "activity" ? "do" : p.kind === "nightlife" ? "nightlife" : p.kind === "gem" ? "gems" : p.kind === "trap" ? "tips" : "transport" }}>Destination guide <ArrowUpRight size={14}/></Link>{p.booking_url && <a className="cta-button" href={p.booking_url} target="_blank" rel="noopener noreferrer">{config.linkLabel} <ArrowUpRight size={15}/></a>}<label className="compare-tick"><input type="checkbox" checked={compare.includes(p.id)} disabled={!compare.includes(p.id) && compare.length >= 3} onChange={() => toggle(p.id)}/>Compare</label></footer>
    </article>)}</div></section>)}</div> : <div className="empty-state"><h2>Nothing matches those filters</h2><p>Try a wider budget or another group.</p><button type="button" className="ghost-button" onClick={() => onSearch({})}>Clear filters</button></div>}
  </>;
}

// Helps decide whether a city pass is cheaper than single tickets, using only the prices the owner entered.
function PassCheck({ picks, city }: { picks: Pick[]; city: string }) {
  const passes = picks.filter((p) => p.category === PASS_CATEGORY && p.price !== null && (!city || p.city === city));
  const [passId, setPassId] = useState('');
  const [chosen, setChosen] = useState<string[]>([]);
  const pass = passes.find((p) => p.id === passId) ?? passes[0];
  if (!pass || pass.price === null) return null;
  const options = picks.filter((p) => p.city === pass.city && p.category !== PASS_CATEGORY && p.category !== FREE_CATEGORY);
  const result = passComparison({ name: pass.name, price: pass.price }, options.filter((o) => chosen.includes(o.id)).map((o) => ({ price: o.price, passName: o.details['pass_name'] ?? '' })));
  const money = (n: number) => priceLabel({ price: n, currency: pass.currency, price_estimated: false, category: '' }, '');
  return <section className="pass-check" aria-label="City pass or single tickets">
    <h2>City pass or single tickets?</h2>
    <p>Tick what you plan to do in {pass.city} and see which works out cheaper.</p>
    {passes.length > 1 && <label className="editor-label">City pass<select value={pass.id} onChange={(e) => { setPassId(e.target.value); setChosen([]); }}>{passes.map((p) => <option key={p.id} value={p.id}>{p.name} — {p.city}</option>)}</select></label>}
    {options.length ? <ul>{options.map((o) => <li key={o.id}><label><input type="checkbox" checked={chosen.includes(o.id)} onChange={() => setChosen((ids) => ids.includes(o.id) ? ids.filter((i) => i !== o.id) : [...ids, o.id])}/><span>{o.name}<small>{priceLabel(o, '')}{(o.details['pass_name'] ?? '').trim().toLowerCase() === pass.name.trim().toLowerCase() ? ' · included in the pass' : ''}</small></span></label></li>)}</ul> : <p>No ticketed activities are listed for {pass.city} yet.</p>}
    {chosen.length > 0 && <div className="pass-result" role="status">
      <p><strong>{result.verdict === 'pass' ? `The ${pass.name} saves you ${money(result.saving)}.` : result.verdict === 'tickets' ? `Single tickets are ${money(-result.saving)} cheaper than the ${pass.name}.` : 'Both cost the same.'}</strong></p>
      <p>Single tickets: {money(result.individualTotal)} · With the pass ({money(pass.price)}): {money(result.withPassTotal)}.{(pass.price_estimated || options.some((o) => chosen.includes(o.id) && o.price_estimated)) ? ' Some of these prices are estimates.' : ''}{result.unknownPrices ? ` ${result.unknownPrices} chosen ${result.unknownPrices === 1 ? 'activity has' : 'activities have'} no listed price and ${result.unknownPrices === 1 ? 'is' : 'are'} left out.` : ''}</p>
    </div>}
  </section>;
}
