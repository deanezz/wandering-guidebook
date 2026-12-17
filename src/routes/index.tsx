import { createFileRoute, Link } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { ArrowRight, ArrowUpRight, Backpack, BadgeCheck, Building2, CalendarDays, Check, Gem, Globe2, Heart, Martini, Mountain, Palmtree, PiggyBank, Ticket, Utensils, Users, Car, TrainFront, Bus, Luggage, ShieldCheck, Wifi } from 'lucide-react';
import { DestinationSearch } from '@/components/destination-search';
import { NewsletterForm } from '@/components/newsletter-form';
import { stories } from '@/lib/travel';
import { travelImage } from '@/lib/travel-images';
import { StoryCard } from '@/components/story-card';
import { AccessLevels } from '@/components/access-levels';
import { countriesOptions, publishedOptions } from '@/lib/post-queries';
import { COUNTRIES_TRAVELLED, TRAVEL_STYLES, countryCards } from '@/lib/countries';
import { pageMeta } from '@/lib/page-meta';
import { LoadError, MissingStory } from '@/components/route-feedback';
export const Route = createFileRoute('/')({ loader: ({ context }) => Promise.all([context.queryClient.ensureQueryData(publishedOptions()), context.queryClient.ensureQueryData(countriesOptions())]), head: () => pageMeta('Travel More. Experience More. Spend Smarter.', 'Personal travel stories, complete city guides, best-value stays, tickets, nightlife and money-saving tips from first-hand trips across 25 countries.'), component: Index, errorComponent: LoadError, notFoundComponent: MissingStory });

const STYLE_ICONS = { 'Beach holidays': Palmtree, 'City breaks': Building2, 'Adventure': Mountain, 'Nightlife': Martini, 'Budget travel': PiggyBank, 'Luxury travel': Gem, 'Couples': Heart, 'Solo travel': Backpack, 'Group travel': Users } as const;

function Index() {
  const { data: published } = useSuspenseQuery(publishedOptions());
  const { data: clubCountries } = useSuspenseQuery(countriesOptions());
  const real = published.length > 0;
  const visible = real ? published : stories;
  const featured = visible[0];
  const countries = countryCards(clubCountries, visible.map((s) => ({ country: ('country' in s && s.country) || s.destination, region: s.region, image: s.image }))).slice(0, 8);
  return <main>
    <section className="hero home-hero" aria-label="Elsewhere travel club">
      <img src={travelImage(real && featured?.image ? featured.image : 'amalfi')} alt={real && featured ? featured.title : 'Pastel hillside houses overlooking the Amalfi Coast and the sea'} width={1792} height={1008} fetchPriority="high"/>
      <div className="hero-content"><div className="hero-text">
        <span className="hero-pill"><Globe2 size={14}/>First-hand trips across {COUNTRIES_TRAVELLED} countries</span>
        <h1><span>Find your</span><span>kind of</span><span>elsewhere.</span></h1>
        <p>Discover places, plan your next escape and bring every part of your journey together.</p>
        <DestinationSearch countries={clubCountries}/>
        <div className="hero-links"><Link to="/destinations">Browse all destinations <ArrowRight size={14}/></Link><Link to="/membership">Go Premium <ArrowUpRight size={14}/></Link></div>
      </div></div>
    </section>
    <div className="page-container">
      <ul className="trust-strip" aria-label="Why members trust the club">
        <li><Globe2 size={18}/><div><strong>{COUNTRIES_TRAVELLED} countries</strong><span>travelled first-hand</span></div></li>
        <li><BadgeCheck size={18}/><div><strong>Personally selected</strong><span>stays, tickets and experiences</span></div></li>
        <li><PiggyBank size={18}/><div><strong>Value first</strong><span>spend less, skip the tourist traps</span></div></li>
      </ul>

      <section className="section reveal"><div className="section-heading"><div><div className="eyebrow">Featured destinations</div><h2>Where next?</h2></div><Link to="/destinations" className="text-link">All destinations <ArrowRight size={15}/></Link></div>
        <div className="country-grid">{countries.map((c) => <Link key={c.slug} to="/destinations/$country" params={{ country: c.slug }} className={`country-card ${c.image ? '' : 'plain'}`}>{c.image && <img src={travelImage(c.image)} alt="" loading="lazy" width={500} height={500}/>}<div className="country-label"><h3>{c.flag ? `${c.flag} ` : ''}{c.name}</h3><p>{c.destinations ? `${c.destinations} ${c.destinations === 1 ? 'destination' : 'destinations'}` : c.guides ? `${c.guides} ${c.guides === 1 ? 'guide' : 'guides'}` : 'Destination guide draft'}</p></div></Link>)}</div>
      </section>

      <section className="section reveal"><div className="section-heading"><div><div className="eyebrow">Explore by travel style</div><h2>Find the trip that fits you</h2></div></div>
        <div className="style-tiles">{TRAVEL_STYLES.map((style) => { const Icon = STYLE_ICONS[style]; return <Link key={style} to="/destinations" search={{ style }} className="style-tile"><Icon size={22}/>{style}</Link>; })}</div>
      </section>

      <section className="section reveal" aria-labelledby="discover-more-title">
        <div className="section-heading"><div><div className="eyebrow">The whole journey</div><h2 id="discover-more-title">Explore more than destinations</h2><p>Find the right part of your trip, whether you are booking one experience or planning the whole journey.</p></div><Link to="/travel" className="text-link">Open travel marketplace <ArrowRight size={15}/></Link></div>
        <div className="home-discovery-grid">
          <Link to="/stays"><Building2 size={22}/><strong>Places to stay</strong><span>Hotels, hostels and apartments</span></Link>
          <Link to="/restaurants"><Utensils size={22}/><strong>Food & restaurants</strong><span>Local favourites and dining</span></Link>
          <Link to="/activities"><Ticket size={22}/><strong>Activities & tickets</strong><span>Attractions and experiences</span></Link>
          <Link to="/nightlife"><Martini size={22}/><strong>Nightlife & events</strong><span>Clubs, bars and parties</span></Link>
          <Link to="/hidden-gems"><Gem size={22}/><strong>Hidden gems</strong><span>Places beyond the obvious</span></Link>
          <Link to="/tourist-traps"><BadgeCheck size={22}/><strong>Travel tips</strong><span>Avoid common mistakes</span></Link>
          <Link to="/transport"><ArrowUpRight size={22}/><strong>Transport</strong><span>Trains, transfers and local travel</span></Link>
          <Link to="/transport"><Car size={22}/><strong>Car rental</strong><span>Road trips and car hire guidance</span></Link>
          <Link to="/transport"><TrainFront size={22}/><strong>Trains & rail passes</strong><span>Rail routes and pass guidance</span></Link>
          <Link to="/transport"><Bus size={22}/><strong>Bus & coach</strong><span>Intercity and local bus travel</span></Link>
          <Link to="/transport"><Luggage size={22}/><strong>Airport transfers</strong><span>Plan airport connections</span></Link>
          <Link to="/plan"><ShieldCheck size={22}/><strong>Travel insurance</strong><span>Understand cover and exclusions</span></Link>
          <Link to="/plan"><Wifi size={22}/><strong>eSIM & connectivity</strong><span>Stay connected abroad</span></Link>
          <Link to="/plan"><CalendarDays size={22}/><strong>Plan your trip</strong><span>Build a checklist and trip draft</span></Link>
        </div>
      </section>

      <section className="section reveal"><div className="section-heading"><div><div className="eyebrow">Personal travel stories</div><h2>From real trips</h2></div><Link to="/stories" className="text-link">View all <ArrowRight size={15}/></Link></div>
        <div className="story-grid">{(real ? visible.slice(0, 3) : stories.slice(1, 4)).map((story) => <StoryCard key={story.slug} story={story}/>)}</div>
        {!real && <p className="demo-disclaimer">Sample content: these example stories and generated photographs are placeholders until the first real guides are published.</p>}
      </section>

      <section className="section feature reveal" aria-labelledby="stays-title">
        <div className="feature-photo"><img src={travelImage('stays')} alt="A bright boutique hotel room opening onto rooftops and the sea" width={1472} height={1104} loading="lazy"/></div>
        <div><div className="eyebrow">Best-value accommodation</div><h2 id="stays-title">Stays worth the money</h2><p>Carefully selected places to stay for every destination, compared on value rather than price alone.</p>
          <ul><li><Check size={16}/>Budget finds, boutique hotels and social hostels</li><li><Check size={16}/>Luxury only where it is worth it</li><li><Check size={16}/>Personal experience and research always labelled</li></ul>
          <Link to="/stays" className="ghost-button">Browse places to stay <ArrowUpRight size={15}/></Link></div>
      </section>

      <section className="section feature flip reveal" aria-labelledby="activities-title">
        <div className="feature-photo"><img src={travelImage('mountains')} alt="An open alpine landscape" width={1472} height={1104} loading="lazy"/></div>
        <div><div className="eyebrow">Experiences and activities</div><h2 id="activities-title">Things to do that are worth your time</h2><p>The best attractions, tickets, city passes and local experiences — and the free things most visitors miss.</p>
          <ul><li><Check size={16}/>Skip-the-line tickets and excursions</li><li><Check size={16}/>A check on whether a city pass really saves money</li><li><Check size={16}/>Restaurants and food experiences for every budget</li></ul>
          <Link to="/activities" className="ghost-button">See things to do <ArrowUpRight size={15}/></Link></div>
      </section>

      <section className="section reveal"><div className="section-heading"><div><div className="eyebrow">Nightlife and hidden gems</div><h2>After dark, and off the map</h2></div></div>
        <div className="duo-tiles">
          <Link to="/nightlife" className="photo-tile"><img src={travelImage('nightlife')} alt="A beach club with daybeds by the sea at sunset" width={1472} height={1104} loading="lazy"/><div><h3>Nightlife & parties</h3><p>Clubs, beach clubs, rooftop bars and festivals, with honest recommendations.</p><span>Explore nightlife <ArrowUpRight size={14}/></span></div></Link>
          <Link to="/hidden-gems" className="photo-tile"><img src={travelImage('kyoto')} alt="" width={1472} height={1104} loading="lazy"/><div><h3>Hidden gems</h3><p>Beaches, viewpoints, restaurants and neighbourhoods most visitors never find.</p><span>Discover hidden gems <ArrowUpRight size={14}/></span></div></Link>
        </div>
      </section>

      <section className="section reveal"><div className="section-heading"><div><div className="eyebrow">Premium membership</div><h2>Two ways to travel with the club</h2></div><Link to="/membership" className="text-link">About Premium <ArrowRight size={15}/></Link></div><AccessLevels/></section>

      <NewsletterForm/>
    </div>
  </main>;
}
