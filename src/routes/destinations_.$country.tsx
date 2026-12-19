import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { ArrowLeft, ArrowUpRight, BedDouble, CalendarDays, MapPin, PartyPopper, Ticket, Utensils, Compass, AlertTriangle, Train } from 'lucide-react';
import { stories } from '@/lib/travel';
import { travelImage } from '@/lib/travel-images';
import { StoryCard } from '@/components/story-card';
import { countriesOptions, pickCountsOptions, publishedOptions } from '@/lib/post-queries';
import { DESTINATION_TYPE_LABEL, DESTINATION_TYPES, countryCities, countrySlug, sameCountry } from '@/lib/countries';
import { pageMeta } from '@/lib/page-meta';
import { LoadError, MissingStory } from '@/components/route-feedback';
import { CountryResearchPanel } from '@/components/country-research-panel';

export const Route = createFileRoute('/destinations_/$country')({
  loader: async ({ context, params }) => {
    const [posts, countries] = await Promise.all([context.queryClient.ensureQueryData(publishedOptions()), context.queryClient.ensureQueryData(countriesOptions()), context.queryClient.ensureQueryData(pickCountsOptions())]);
    const country = countries.find((c) => c.slug === params.country);
    const allGuides = [...stories, ...posts.filter((post) => !stories.some((sample) => sample.slug === post.slug))];
    const named = allGuides.map((post) => ('country' in post && post.country) || post.destination).find((name) => countrySlug(name) === params.country);
    if (!country && !named) throw notFound();
    return { name: country?.name ?? named ?? '' };
  },
  head: ({ loaderData }) => loaderData ? pageMeta(loaderData.name, `Explore ${loaderData.name} with Elsewhere: destinations, stories, insider guides, places to stay, things to do and nightlife.`) : { meta: [{ title: 'Destination | Elsewhere' }, { name: 'robots', content: 'noindex' }] },
  component: CountryPage, errorComponent: LoadError, notFoundComponent: () => <div className="empty-state"><h2>This destination isn’t here yet</h2><p>Destination draft: add its overview, places to visit, seasonal advice, personal stories and category recommendations.</p><Link to="/destinations" className="light-button">All destinations</Link></div>,
});

const COUNTRY_SECTIONS = [
  { kind: 'stay', to: '/stays', icon: BedDouble, title: 'Accommodation', text: 'Budget stays, hotels, hostels, boutique and luxury.' },
  { kind: 'restaurant', to: '/restaurants', icon: Utensils, title: 'Restaurants & food', text: 'Local food, cheap eats, brunch and special tables.' },
  { kind: 'activity', to: '/activities', icon: Ticket, title: 'Activities & attractions', text: 'Tickets, city passes, excursions and experiences.' },
  { kind: 'nightlife', to: '/nightlife', icon: PartyPopper, title: 'Nightlife', text: 'Clubs, beach clubs, bars and parties.' },
  { kind: 'gem', to: '/hidden-gems', icon: Compass, title: 'Hidden gems', text: 'Beaches, viewpoints, neighbourhoods and local finds.' },
  { kind: 'trap', to: '/tourist-traps', icon: AlertTriangle, title: 'Tourist traps & tips', text: 'Avoid overpriced places, mistakes and common scams.' },
  { kind: 'transport', to: '/transport', icon: Train, title: 'Transport', text: 'Airport transfers, public transport, trains and ferries.' },
] as const;

function CountryPage() {
  const { country: slug } = Route.useParams();
  const { name } = Route.useLoaderData();
  const { data: published } = useSuspenseQuery(publishedOptions());
  const { data: countries } = useSuspenseQuery(countriesOptions());
  const { data: counts } = useSuspenseQuery(pickCountsOptions());
  const country = countries.find((c) => c.slug === slug);
  const allGuides = [...stories, ...published.filter((post) => !stories.some((sample) => sample.slug === post.slug))];
  const guides = allGuides.map((post) => ({ ...post, country: ('country' in post && post.country) || post.destination, premium_sections: 'premium_sections' in post ? post.premium_sections : [] as string[] })).filter((post) => countrySlug(post.country) === slug);
  const picks = counts.filter((c) => countrySlug(c.country) === slug);
  const places = country?.destinations ?? [];
  const cities = countryCities(places.map((d) => d.name), [...guides.map((g) => g.destination), ...picks.map((p) => p.city)]);
  const cover = country?.image || (guides.find((g) => g.image)?.image ?? '');
  return <main className="page-container country-page">
    <section className={`hero country-hero ${cover ? '' : 'plain'}`}>{cover && <img src={travelImage(cover)} alt="" width={1792} height={1008} fetchPriority="high"/>}<div className="hero-content"><Link to="/destinations" className="hero-pill"><ArrowLeft size={14}/>All destinations</Link><h1>{country?.flag ? `${country.flag} ` : ''}{name}</h1><p>{country?.continent ?? guides[0]?.region}{country?.styles.length ? ` · ${country.styles.join(' · ')}` : ''}</p></div></section>
    <div className="country-facts">
      <article><h2>Overview</h2><p className="preserve-lines">{country?.overview || 'Draft: add a concise country introduction, the regions worth exploring, local highlights and practical context for planning a first visit.'}</p></article>
      <article><h2><CalendarDays size={18}/>Best time to visit</h2><p className="preserve-lines">{country?.best_time || 'Draft: add the best months to visit, seasonal weather, peak and quieter periods, and any major events. Check current climate and event dates before publishing.'}</p></article>
      <article><h2><MapPin size={18}/>Places I have visited</h2>{cities.length ? <ul className="city-list">{cities.map((c) => { const place = places.find((d) => sameCountry(d.name, c)); return <li key={c}>{place ? <Link to="/destinations/$country/$destination" params={{ country: slug, destination: place.slug }}>{c}</Link> : c}</li>; })}</ul> : <p className="preserve-lines">Destination list draft: add the cities or regions visited, then link each one to its own guide. No places have been listed here yet.</p>}</article>
    </div>
    <CountryResearchPanel country={name}/>
    {places.length > 0 && <section className="section"><div className="section-heading"><div><div className="eyebrow">{places.length} {places.length === 1 ? 'destination' : 'destinations'}</div><h2>Where to go in {name}</h2></div></div>
      <div className="country-grid">{places.map((d) => <Link key={d.slug} to="/destinations/$country/$destination" params={{ country: slug, destination: d.slug }} className={`country-card ${d.image ? '' : 'plain'}`}>{d.image && <img src={d.image} alt="" loading="lazy" width={500} height={500}/>}<div className="country-label"><h3>{d.name}</h3><p>{DESTINATION_TYPE_LABEL[DESTINATION_TYPES.find((t) => t === d.destination_type) ?? 'city']}</p></div><ArrowUpRight className="country-arrow" size={18}/></Link>)}</div>
    </section>}
    <section className="section"><div className="section-heading"><div><div className="eyebrow">Free to read</div><h2>Personal experiences & city guides</h2></div></div>
      {guides.some((guide) => stories.some((sample) => sample.slug === guide.slug)) && <p className="sample-note">Editorial starter guides are research-based, not first-hand trip reports. Check current local information before booking.</p>}
      {guides.length ? <div className="story-grid">{guides.map((g) => <StoryCard key={g.slug} story={g}/>)}</div> : <p className="quiet">Story draft: add a first-hand account from {name}, including where you stayed, what you did, what it cost and what you would do differently.</p>}
    </section>
    <section className="section"><div className="section-heading"><div><div className="eyebrow">Explore {name}</div><h2>Recommendations by category</h2><p>Choose a section to explore recommendations across the country and its cities.</p></div></div>
      <div className="plan-tiles">
        {COUNTRY_SECTIONS.map((l) => { const n = picks.filter((p) => p.kind === l.kind).reduce((sum, p) => sum + p.picks, 0); const cities = Array.from(new Set(picks.filter((p) => p.kind === l.kind).map((p) => p.city).filter(Boolean))); return <Link key={l.kind} to={l.to} search={{ country: name }} className="plan-tile"><l.icon size={22}/><h3>{l.title}</h3><p>{l.text}</p><span>{n ? `${n} ${n === 1 ? "recommendation" : "recommendations"} · ${cities.length} ${cities.length === 1 ? "city" : "cities"}` : `${l.title} draft: ${l.text} Add verified places, prices where available, practical details and a note on whether each recommendation is first-hand or researched.`}</span></Link>; })}
      </div>
    </section>
  </main>;
}
