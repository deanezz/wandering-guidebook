import { createFileRoute, Link } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { ArrowUpRight } from 'lucide-react';
import { z } from 'zod';
import { stories } from '@/lib/travel';
import { travelImage } from '@/lib/travel-images';
import { countriesOptions, publishedOptions } from '@/lib/post-queries';
import { TRAVEL_STYLES, countryCards, filterCountries } from '@/lib/countries';
import { pageMeta } from '@/lib/page-meta';
import { LoadError, MissingStory } from '@/components/route-feedback';
export const Route = createFileRoute('/destinations')({ validateSearch: z.object({ continent: z.string().optional(), style: z.string().optional() }), loader: ({ context }) => Promise.all([context.queryClient.ensureQueryData(publishedOptions()), context.queryClient.ensureQueryData(countriesOptions())]), head: () => pageMeta('Destinations', 'Explore the club by continent and country: stories, insider guides, stays, activities and nightlife for every destination.'), component: Destinations, errorComponent: LoadError, notFoundComponent: MissingStory });
function Destinations() {
  const { data } = useSuspenseQuery(publishedOptions());
  const { data: countries } = useSuspenseQuery(countriesOptions());
  const { continent = '', style = '' } = Route.useSearch();
  const allGuides = [...stories, ...data.filter((post) => !stories.some((sample) => sample.slug === post.slug))];
  const posts = allGuides.map((s) => ({ country: ('country' in s && s.country) || s.destination, region: s.region, image: s.image }));
  const cards = countryCards(countries, posts);
  const continents = Array.from(new Set(cards.map((c) => c.continent)));
  const shown = filterCountries(cards, { continent, style });
  const groups = continents.filter((c) => !continent || c === continent).map((c) => ({ continent: c, cards: shown.filter((card) => card.continent === c) })).filter((g) => g.cards.length);
  const keep = (next: { continent?: string; style?: string }) => ({ ...(next.continent ? { continent: next.continent } : {}), ...(next.style ? { style: next.style } : {}) });
  return <main className="page-container">
    <section className="collection-intro"><div className="eyebrow">{cards.length} countries to explore · researched guides & personal stories</div><h1>Where do you want to go?</h1><p>Choose a country to explore its destinations, stories, insider guides, places to stay, things to do and nightlife.</p></section>
    <div className="browse-tools"><div className="filter-list" role="group" aria-label="Continent">{['', ...continents].map((c) => <Link to="/destinations" search={keep({ continent: c, style })} key={c} className={`filter ${continent === c ? 'active' : ''}`}>{c || 'All continents'}</Link>)}</div></div>
    <div className="style-filters" role="group" aria-label="Travel style">{TRAVEL_STYLES.map((s) => <Link to="/destinations" search={keep({ continent, style: style === s ? '' : s })} key={s} aria-pressed={style === s} className={`filter small ${style === s ? 'active' : ''}`}>{s}</Link>)}</div>
    <p className="sample-note">Editorial starter guides are research-based, not first-hand trip reports. Country counts reflect the destinations currently listed in the database and guide collection.</p>
    {groups.length ? groups.map((g) => <section className="section continent" key={g.continent}><div className="section-heading"><div><div className="eyebrow">{g.cards.length} {g.cards.length === 1 ? 'country' : 'countries'}</div><h2>{g.continent}</h2></div></div>
      <div className="country-grid">{g.cards.map((c) => <Link key={c.slug} to="/destinations/$country" params={{ country: c.slug }} className={`country-card ${c.image ? '' : 'plain'}`}>{c.image && <img src={travelImage(c.image)} alt="" loading="lazy" width={500} height={500}/>}<div className="country-label"><h3>{c.flag ? `${c.flag} ` : ''}{c.name}</h3><p>{[c.destinations ? `${c.destinations} ${c.destinations === 1 ? 'destination' : 'destinations'}` : '', c.guides ? `${c.guides} ${c.guides === 1 ? 'guide' : 'guides'}` : ''].filter(Boolean).join(' · ') || 'Draft slot · add a guide'}</p></div><ArrowUpRight className="country-arrow" size={18}/></Link>)}</div>
    </section>) : <div className="empty-state"><h2>No countries match yet</h2><p>{style ? `No country is marked for “${style}” yet.` : 'Nothing here yet.'}</p><Link to="/destinations" search={{}} className="light-button">Show all countries</Link></div>}
  </main>;
}
