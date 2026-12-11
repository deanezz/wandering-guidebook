import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { ArrowLeft, BedDouble, CalendarDays, Crown, PartyPopper, Ticket, Wallet } from 'lucide-react';
import { StoryCard } from '@/components/story-card';
import { destinationOptions, pickCountsOptions, publishedOptions } from '@/lib/post-queries';
import { DESTINATION_TYPE_LABEL, DESTINATION_TYPES, sameCountry } from '@/lib/countries';
import { formatPrice } from '@/lib/price-search';
import { pageMeta } from '@/lib/page-meta';
import { LoadError } from '@/components/route-feedback';

export const Route = createFileRoute('/destinations_/$country_/$destination')({
  loader: async ({ context, params }) => {
    const [found] = await Promise.all([context.queryClient.ensureQueryData(destinationOptions(params.country, params.destination)), context.queryClient.ensureQueryData(publishedOptions()), context.queryClient.ensureQueryData(pickCountsOptions())]);
    if (!found) throw notFound();
    return { name: found.destination.name, country: found.country.name, image: found.destination.image };
  },
  head: ({ loaderData }) => loaderData
    ? { meta: [...pageMeta(`${loaderData.name}, ${loaderData.country}`, `${loaderData.name} with Elsewhere: first-hand stories and guides, when to go, what a day costs, places to stay, things to do and nightlife.`).meta, ...(loaderData.image ? [{ property: 'og:image', content: loaderData.image }, { name: 'twitter:image', content: loaderData.image }] : [])] }
    : { meta: [{ title: 'Destination | Elsewhere' }, { name: 'robots', content: 'noindex' }] },
  component: DestinationPage, errorComponent: LoadError,
  notFoundComponent: () => <div className="empty-state"><h2>This destination isn’t here yet</h2><p>It may be added soon.</p><Link to="/destinations" className="light-button">All destinations</Link></div>,
});

const PLAN = [
  { kind: 'stay', to: '/stays', icon: BedDouble, title: 'Accommodation', text: 'Handpicked places to stay, compared on value.' },
  { kind: 'activity', to: '/activities', icon: Ticket, title: 'Activities & attractions', text: 'Tickets, city passes and experiences.' },
  { kind: 'nightlife', to: '/nightlife', icon: PartyPopper, title: 'Nightlife', text: 'Clubs, beach clubs, bars and parties.' },
] as const;

function DestinationPage() {
  const params = Route.useParams();
  const { data: found } = useSuspenseQuery(destinationOptions(params.country, params.destination));
  const { data: published } = useSuspenseQuery(publishedOptions());
  const { data: counts } = useSuspenseQuery(pickCountsOptions());
  if (!found) return null;
  const { destination, country } = found;
  const guides = published.filter((p) => sameCountry(p.destination, destination.name) && (!p.country || sameCountry(p.country, country.name)));
  const picks = counts.filter((c) => sameCountry(c.city, destination.name));
  const type = DESTINATION_TYPE_LABEL[DESTINATION_TYPES.find((t) => t === destination.destination_type) ?? 'city'];
  return <main className="page-container country-page">
    <section className={`hero country-hero ${destination.image ? '' : 'plain'}`}>{destination.image && <img src={destination.image} alt="" width={1792} height={1008} fetchPriority="high"/>}<div className="hero-content"><Link to="/destinations/$country" params={{ country: country.slug }} className="hero-pill"><ArrowLeft size={14}/>{country.flag} {country.name}</Link><h1>{destination.name}</h1><p>{type} · {country.name}</p></div></section>
    <div className="country-facts">
      <article><h2>About {destination.name}</h2><p className="preserve-lines">{destination.description || 'The description for this destination is being written.'}</p></article>
      <article><h2><CalendarDays size={18}/>Best time to visit</h2><p className="preserve-lines">{destination.best_time_to_visit || 'Coming soon.'}</p></article>
      <article><h2><Wallet size={18}/>Average daily budget</h2>{destination.average_daily_budget === null ? <p>Coming soon.</p> : <p><strong className="budget-figure">{formatPrice({ price: destination.average_daily_budget, currency: destination.currency })}</strong> a day, per person. An indicative figure from my own trips; prices change.</p>}</article>
    </div>
    <section className="section"><div className="section-heading"><div><div className="eyebrow">Free to read</div><h2>Stories & guides from {destination.name}</h2></div></div>
      {guides.length ? <div className="story-grid">{guides.map((g) => <StoryCard key={g.slug} story={g}/>)}</div> : <p className="quiet">The first story from {destination.name} is on its way.</p>}
    </section>
    <section className="section"><div className="section-heading"><div><div className="premium-badge"><Crown size={14}/>Premium</div><h2>Plan your time in {destination.name}</h2></div></div>
      <div className="plan-tiles three">{PLAN.map((l) => { const n = picks.filter((p) => p.kind === l.kind).reduce((sum, p) => sum + p.picks, 0); return <Link key={l.kind} to={l.to} search={{ city: destination.name }} className="plan-tile"><l.icon size={22}/><h3>{l.title}</h3><p>{l.text}</p><span>{n ? `${n} ${n === 1 ? 'recommendation' : 'recommendations'}` : 'Coming soon'}</span></Link>; })}</div>
    </section>
  </main>;
}
