import { createFileRoute, Link } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { ArrowRight, ArrowUpRight, BadgeCheck, BookOpen, Globe2, Map, PiggyBank, Plane, Scale, Ticket } from 'lucide-react';
import { stories } from '@/lib/travel';
import { travelImage } from '@/lib/travel-images';
import { StoryCard } from '@/components/story-card';
import { AccessLevels } from '@/components/access-levels';
import { countriesOptions, publishedOptions } from '@/lib/post-queries';
import { COUNTRIES_TRAVELLED, countryCards } from '@/lib/countries';
import { pageMeta } from '@/lib/page-meta';
import { LoadError, MissingStory } from '@/components/route-feedback';
export const Route = createFileRoute('/')({ loader: ({ context }) => Promise.all([context.queryClient.ensureQueryData(publishedOptions()), context.queryClient.ensureQueryData(countriesOptions())]), head: () => pageMeta('The travel club built on real trips', 'Personal travel stories, complete city guides, best-value stays, tickets, nightlife and money-saving tips from first-hand trips across 25 countries.'), component: Index, errorComponent: LoadError, notFoundComponent: MissingStory });

const photoTiles = [
  { image: 'stays', alt: 'A bright boutique hotel room opening onto rooftops and the sea', title: 'Stays worth the money', text: 'Carefully selected places to stay, from affordable finds to premium treats.' },
  { image: 'nightlife', alt: 'A beach club with daybeds by the sea at sunset', title: 'Nightlife, beach clubs & festivals', text: 'Where to go out, and the hidden gems most visitors miss.' },
  { image: 'food', alt: 'An evening street food market with a cook plating local dishes', title: 'Restaurants & local experiences', text: 'Authentic places to eat and things to do, without the tourist traps.' },
];
const iconTiles = [
  { icon: BookOpen, title: 'Personal stories', text: 'Real trips, honest recommendations.', free: true },
  { icon: Map, title: 'City guides & itineraries', text: 'Complete guides with day-by-day plans and budgets.', free: false },
  { icon: Plane, title: 'Flights & transport', text: 'Best-value flights and travel connections.', free: false },
  { icon: Ticket, title: 'Tickets & city passes', text: 'Attraction tickets, passes and activities for less.', free: false },
  { icon: PiggyBank, title: 'Money-saving tips', text: 'Practical tips to spend less and avoid tourist traps.', free: true },
];

function Index() {
  const { data: published } = useSuspenseQuery(publishedOptions());
  const { data: clubCountries } = useSuspenseQuery(countriesOptions());
  const real = published.length > 0;
  const visible = real ? published : stories;
  const featured = visible[0]!;
  const countries = countryCards(clubCountries, visible.map((s) => ({ country: ('country' in s && s.country) || s.destination, region: s.region, image: s.image }))).slice(0, 8);
  return <main>
    <div className="page-container">
      <section className="hero" aria-label="Elsewhere travel club">
        <img src={travelImage(real && featured.image ? featured.image : 'amalfi')} alt={real ? featured.title : 'Pastel hillside houses overlooking the Amalfi Coast and the sea'} width={1792} height={1008} fetchPriority="high"/>
        <div className="hero-content">
          <span className="hero-pill"><Globe2 size={14}/>A travel club, not a travel blog</span>
          <h1>Travel better with someone who’s <em>already been.</em></h1>
          <p>Personal stories, complete city guides, best-value stays, tickets and nightlife — from first-hand trips across {COUNTRIES_TRAVELLED} countries.</p>
          <div className="hero-actions"><Link to="/destinations" className="light-button">Start exploring free <ArrowRight size={16}/></Link><Link to="/membership" className="cta-button">Go Premium <ArrowUpRight size={16}/></Link></div>
        </div>
      </section>
      <ul className="trust-strip" aria-label="Why members trust the club">
        <li><Globe2 size={18}/><div><strong>{COUNTRIES_TRAVELLED} countries</strong><span>travelled first-hand</span></div></li>
        <li><BadgeCheck size={18}/><div><strong>Personally selected</strong><span>stays, tickets and experiences</span></div></li>
        <li><PiggyBank size={18}/><div><strong>Value first</strong><span>spend less, skip the tourist traps</span></div></li>
      </ul>

      <section className="section"><div className="section-heading"><div><div className="eyebrow">Inside the club</div><h2>Everything for the trip, in one place</h2></div></div>
        <div className="photo-tiles">{photoTiles.map((t) => <article key={t.title} className="photo-tile"><img src={travelImage(t.image)} alt={t.alt} width={1472} height={1104} loading="lazy"/><div><span className="tag premium">Premium</span><h3>{t.title}</h3><p>{t.text}</p></div></article>)}</div>
        <div className="icon-tiles">{iconTiles.map((t) => <article key={t.title} className="icon-tile"><t.icon size={22}/><h3>{t.title}</h3><p>{t.text}</p><span className={`tag ${t.free ? '' : 'premium'}`}>{t.free ? 'Free' : 'Premium'}</span></article>)}</div>
      </section>

      <section className="section"><div className="section-heading"><div><div className="eyebrow">Latest from the club</div><h2>Stories & guides</h2></div><Link to="/stories" className="text-link">View all <ArrowRight size={15}/></Link></div>
        <div className="story-grid">{(real ? visible.slice(0, 3) : stories.slice(1, 4)).map((story) => <StoryCard key={story.slug} story={story}/>)}</div>
        {!real && <p className="demo-disclaimer">Sample content: these example stories and generated photographs are placeholders until the first real guides are published.</p>}
      </section>

      <section className="section"><div className="section-heading"><div><div className="eyebrow">Where next?</div><h2>Explore by country</h2></div><Link to="/destinations" className="text-link">All destinations <ArrowRight size={15}/></Link></div>
        <div className="country-grid">{countries.map((c) => <Link key={c.slug} to="/destinations/$country" params={{ country: c.slug }} className={`country-card ${c.image ? '' : 'plain'}`}>{c.image && <img src={travelImage(c.image)} alt="" loading="lazy" width={500} height={500}/>}<div className="country-label"><h3>{c.flag ? `${c.flag} ` : ''}{c.name}</h3><p>{c.guides ? `${c.guides} ${c.guides === 1 ? 'guide' : 'guides'}` : 'Guide coming soon'}</p></div></Link>)}</div>
      </section>

      <section className="section"><div className="section-heading"><div><div className="eyebrow">Membership</div><h2>Two ways to travel with the club</h2></div></div><AccessLevels/></section>

      <section className="journal-note"><Scale className="note-icon" size={44} strokeWidth={1.3}/><div><h2>Compare prices before you book</h2><p>Premium members check stays on Booking.com, Airbnb and Hostelworld side by side, and look up tickets for experiences, parties and festivals.</p></div><Link to="/compare" className="ghost-button">Compare prices <ArrowUpRight size={15}/></Link></section>
    </div>
  </main>;
}
