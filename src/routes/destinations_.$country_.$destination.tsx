import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { z } from 'zod';
import { ArrowLeft, ArrowUpRight, CalendarDays, Crown, MapPin, Wallet } from 'lucide-react';
import { StoryCard } from '@/components/story-card';
import { PicksContent } from '@/components/picks-page';
import { SaveButton } from '@/components/save-button';
import { destinationOptions, destinationResearchOptions, freePicksOptions, pickCountsOptions, publishedOptions } from '@/lib/post-queries';
import { DESTINATION_TYPE_LABEL, DESTINATION_TYPES, sameCountry } from '@/lib/countries';
import { GUIDE_SECTIONS } from '@/lib/guide-sections';
import type { PickKind, PickSearch } from '@/lib/picks';
import { formatPrice } from '@/lib/price-search';
import { pageMeta } from '@/lib/page-meta';
import { LoadError } from '@/components/route-feedback';
import { CityResearchPanel } from '@/components/city-research-panel';

// One template for every destination: each tab reads what is attached to the destination in the database.
type Tab = { key: string; label: string; title: string; kind?: PickKind; researchCategory?: string; guides: readonly string[] };
const TABS: readonly Tab[] = [
  { key: 'overview', label: 'Overview', title: '', guides: [] },
  { key: 'stay', label: 'Where to stay', title: 'Recommended accommodation', kind: 'stay', guides: ['neighbourhoods', 'stay'] },
  { key: 'eat', label: 'Restaurants', title: 'Best restaurants', kind: 'restaurant', guides: ['food'] },
  { key: 'do', label: 'Things to do & tickets', title: 'Activities, attractions, tickets and city passes', kind: 'activity', guides: ['things', 'tickets', 'views', 'daytrips'] },
  { key: 'nightlife', label: 'Nightlife', title: 'Nightlife and parties', kind: 'nightlife', guides: ['nightlife'] },
  { key: 'gems', label: 'Hidden gems', title: 'Hidden gems', kind: 'gem', guides: ['gems'] },
  { key: 'transport', label: 'Getting around', title: 'Transport recommendations', kind: 'transport', researchCategory: 'transport', guides: ['transport'] },
  { key: 'city-pass', label: 'City passes', title: 'City passes and transport cards', researchCategory: 'city_pass', guides: ['tickets'] },
  { key: 'taxi', label: 'Taxis & ride-hailing', title: 'Taxis and ride-hailing prices', researchCategory: 'taxi', guides: ['transport'] },
  { key: 'shopping', label: 'Shopping', title: 'Markets, shopping streets and local brands', researchCategory: 'shopping', guides: [] },
  { key: 'practical', label: 'Practical guide', title: 'Practical information for visitors', researchCategory: 'practical', guides: [] },
  { key: 'itineraries', label: 'Itineraries', title: 'Suggested itineraries', guides: ['days', 'budget'] },
  { key: 'tips', label: 'Tips & mistakes', title: 'Travel tips and mistakes to avoid', kind: 'trap', guides: ['wish', 'traps', 'differently'] },
];
const tabFor = (key: string | undefined) => TABS.find((t) => t.key === key) ?? TABS[0]!;

export const Route = createFileRoute('/destinations_/$country_/$destination')({
  validateSearch: z.object({ tab: z.string().optional() }),
  loaderDeps: ({ search }) => ({ tab: search.tab ?? '' }),
  loader: async ({ context, params, deps }) => {
    const kind = tabFor(deps.tab).kind;
    const [found] = await Promise.all([context.queryClient.ensureQueryData(destinationOptions(params.country, params.destination)), context.queryClient.ensureQueryData(publishedOptions()), context.queryClient.ensureQueryData(pickCountsOptions()), kind ? context.queryClient.ensureQueryData(freePicksOptions(kind)) : null]);
    if (!found) throw notFound();
    await context.queryClient.ensureQueryData(destinationResearchOptions(found.destination.id));
    return { name: found.destination.name, country: found.country.name, image: found.destination.image };
  },
  head: ({ loaderData }) => loaderData
    ? { meta: [...pageMeta(`${loaderData.name}, ${loaderData.country}`, `${loaderData.name} with Elsewhere: first-hand stories and guides, when to go, what a day costs, places to stay, restaurants, things to do, nightlife and how to get around.`).meta, ...(loaderData.image ? [{ property: 'og:image', content: loaderData.image }, { name: 'twitter:image', content: loaderData.image }] : [])] }
    : { meta: [{ title: 'Destination | Elsewhere' }, { name: 'robots', content: 'noindex' }] },
  component: DestinationPage, errorComponent: LoadError,
  notFoundComponent: () => <div className="empty-state"><h2>This destination isn’t here yet</h2><p>This destination has not been published yet. Explore another destination or return to the country guide.</p><Link to="/destinations" className="light-button">All destinations</Link></div>,
});

function DestinationPage() {
  const params = Route.useParams();
  const search = Route.useSearch();
  const tab = tabFor(search.tab);
  const [filters, setFilters] = useState<{ tab: string; value: PickSearch }>({ tab: tab.key, value: {} });
  const { data: found } = useSuspenseQuery(destinationOptions(params.country, params.destination));
  const { data: published } = useSuspenseQuery(publishedOptions());
  if (!found) return null;
  const { destination, country, itineraries } = found;
  const guides = published.filter((p) => p.destination_id === destination.id || (!p.destination_id && sameCountry(p.destination, destination.name) && (!p.country || sameCountry(p.country, country.name))));
  const type = DESTINATION_TYPE_LABEL[DESTINATION_TYPES.find((t) => t === destination.destination_type) ?? 'city'];
  // Guides for this destination whose Premium part covers the subject of the open tab.
  const covering = GUIDE_SECTIONS.filter((s) => tab.guides.includes(s.key)).map((s) => ({ section: s, guides: guides.filter((g) => g.premium_sections.includes(s.key)) })).filter((c) => c.guides.length);
  return <main className="page-container country-page">
    <section className={`hero country-hero ${destination.image ? '' : 'plain'}`}>{destination.image && <img src={destination.image} alt="" width={1792} height={1008} fetchPriority="high"/>}<div className="hero-content"><Link to="/destinations/$country" params={{ country: country.slug }} className="hero-pill"><ArrowLeft size={14}/>{country.flag} {country.name}</Link><h1>{destination.name}</h1><p>{type} · {country.name} · {country.continent}</p><div className="hero-actions"><SaveButton type="destination" id={destination.id} name={destination.name}/></div></div></section>
    <nav className="dest-tabs" aria-label={`${destination.name} sections`}>{TABS.map((t) => <Link key={t.key} to="/destinations/$country/$destination" params={params} search={t.key === 'overview' ? {} : { tab: t.key }} replace resetScroll={false} activeProps={{ className: '' }} aria-current={t.key === tab.key ? 'page' : undefined} className={`filter ${t.key === tab.key ? 'active' : ''}`}>{t.label}</Link>)}</nav>

    {tab.key === 'overview' ? <>
      <div className="country-facts">
        <article><h2>About {destination.name}</h2><p className="preserve-lines">{destination.description || 'A destination overview has not been published yet.'}</p></article>
        <article><h2><MapPin size={18}/>Country and location</h2><p>{type} in <Link className="text-link" to="/destinations/$country" params={{ country: country.slug }}>{country.name}</Link>, {country.continent}.</p></article>
        <article><h2><CalendarDays size={18}/>Best time to visit</h2><p className="preserve-lines">{destination.best_time_to_visit || 'Seasonal guidance has not been published yet. Check local weather and event dates before travelling.'}</p></article>
        <article><h2><Wallet size={18}/>Estimated daily budget</h2>{destination.average_daily_budget === null ? <p>No daily budget has been published for this destination yet. Costs vary by season and travel style; check current accommodation, transport and attraction prices before planning.</p> : <p><strong className="budget-figure">{formatPrice({ price: destination.average_daily_budget, currency: destination.currency })}</strong> a day, per person. This is an indicative figure; confirm current costs before booking.</p>}</article>
      </div>
      <CityResearchPanel destinationId={destination.id} country={country.name} city={destination.name} kind="overview"/>
      <section className="section"><div className="section-heading"><div><div className="eyebrow">Free to read</div><h2>My personal travel experience</h2></div></div>
        {guides.length ? <div className="story-grid">{guides.map((g) => <StoryCard key={g.slug} story={g}/>)}</div> : <p className="quiet">The first story from {destination.name} is on its way.</p>}
      </section>
    </> : <section className="section" aria-labelledby="tab-title">
      <div className="section-heading"><div><div className="eyebrow">{destination.name}</div><h2 id="tab-title">{tab.title}</h2></div></div>
      {covering.length > 0 && <aside className="guide-links" aria-label="In my insider guides"><h3><Crown size={15}/>Covered in my insider guides</h3><ul>{covering.map((c) => <li key={c.section.key}><strong>{c.section.title}</strong>{c.guides.map((g) => <Link key={g.slug} className="text-link" to="/journal/$slug" params={{ slug: g.slug }}>{g.title}</Link>)}</li>)}</ul></aside>}
      {tab.kind
        ? <><div className={`picks-${tab.kind}`}><PicksContent kind={tab.kind} place={{ id: destination.id, name: destination.name, country: country.name }} search={filters.tab === tab.key ? filters.value : {}} onSearch={(value) => setFilters({ tab: tab.key, value })}/></div><CityResearchPanel destinationId={destination.id} country={country.name} city={destination.name} kind={tab.kind}/></>
        : tab.researchCategory ? <CityResearchPanel destinationId={destination.id} country={country.name} city={destination.name} kind={tab.researchCategory}/> : itineraries.length ? <div className="pick-grid">{itineraries.map((i) => <article key={i.id} className="pick-card"><header><div className="pick-tags"><span className="tag">{i.duration_days} {i.duration_days === 1 ? 'day' : 'days'}</span></div><h3>{i.title}</h3></header>{i.estimated_budget !== null && <div className="pick-facts"><strong>About {formatPrice({ price: i.estimated_budget, currency: i.currency })} (estimated)</strong></div>}{i.description && <p className="preserve-lines">{i.description}</p>}</article>)}</div>
          : <div className="empty-state"><h2>No itineraries for {destination.name} yet</h2><p>No day-by-day itinerary has been published for this destination yet. You can build your own route in the trip planner.</p><Link to="/plan" className="text-link">Open trip planner <ArrowUpRight size={14}/></Link></div>}
    </section>}
  </main>;
}
