import { createFileRoute, Link } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { ArrowRight, ArrowUpRight, Backpack, BadgeCheck, Building2, CalendarDays, Check, Gem, Globe2, Heart, Martini, Mountain, Palmtree, PiggyBank, Ticket, Utensils, Users, Car, ShieldCheck, Compass, Sparkles, MapPinned, Plane } from 'lucide-react';
import { DestinationSearch } from '@/components/destination-search';
import { NewsletterForm } from '@/components/newsletter-form';
import { stories } from '@/lib/travel';
import { travelImage } from '@/lib/travel-images';
import { StoryCard } from '@/components/story-card';
import { countriesOptions, publishedOptions } from '@/lib/post-queries';
import { TRAVEL_STYLES, countryCards } from '@/lib/countries';
import { pageMeta } from '@/lib/page-meta';
import { LoadError, MissingStory } from '@/components/route-feedback';

export const Route = createFileRoute('/')({
  loader: ({ context }) => Promise.all([
    context.queryClient.ensureQueryData(publishedOptions()),
    context.queryClient.ensureQueryData(countriesOptions()),
  ]),
  head: () => pageMeta(
    'Elsewhere — Travel well, go further.',
    'Discover destinations, compare travel options and bring every part of your journey together with Elsewhere.'
  ),
  component: Index,
  errorComponent: LoadError,
  notFoundComponent: MissingStory,
});

const STYLE_ICONS = {
  'Beach holidays': Palmtree, 'City breaks': Building2, 'Adventure': Mountain,
  'Nightlife': Martini, 'Budget travel': PiggyBank, 'Luxury travel': Gem,
  'Couples': Heart, 'Solo travel': Backpack, 'Group travel': Users,
} as const;

function Index() {
  const { data: published } = useSuspenseQuery(publishedOptions());
  const { data: clubCountries } = useSuspenseQuery(countriesOptions());
  const real = published.length > 0;
  const visible = real ? published : stories;
  const featured = visible[0];
  const countries = countryCards(
    clubCountries,
    visible.map((s) => ({ country: ('country' in s && s.country) || s.destination, region: s.region, image: s.image }))
  ).slice(0, 8);

  return <main className="home-page">
    <section className="hero home-hero" aria-label="Discover your next journey">
      <img src={travelImage(real && featured?.image ? featured.image : 'amalfi')} alt={real && featured ? featured.title : 'Sunlit coastal village overlooking the Mediterranean'} width={1792} height={1008} fetchPriority="high"/>
      <div className="home-hero-topline"><span><Compass size={15}/> THE WORLD, WELL TRAVELLED</span><span className="home-hero-edition">INSPIRATION · PLANNING · DISCOVERY</span></div>
      <div className="hero-content">
        <div className="hero-text">
          <span className="hero-pill"><Globe2 size={14}/> A better way to see the world</span>
          <h1><span>Go further.</span><span><em>Travel better.</em></span></h1>
          <p>Find places worth going, make smarter travel decisions and bring every part of your journey together.</p>
          <div className="home-search-wrap"><span className="home-search-label">WHERE WILL YOU GO NEXT?</span><DestinationSearch countries={clubCountries}/></div>
          <div className="hero-links"><Link to="/destinations">Explore destinations <ArrowRight size={15}/></Link><Link to="/plan">Start planning <ArrowUpRight size={15}/></Link></div>
        </div>
      </div>
      <div className="home-hero-caption"><span>01 / DISCOVER</span><span>Find your own elsewhere.</span></div>
    </section>

    <div className="page-container">
      <section className="home-proof-strip" aria-label="The Elsewhere approach">
        <div><span className="home-proof-index">01</span><div><strong>Discover with perspective</strong><span>Destination guides and useful local context</span></div></div>
        <div><span className="home-proof-index">02</span><div><strong>Choose with confidence</strong><span>Clear comparisons and transparent information</span></div></div>
        <div><span className="home-proof-index">03</span><div><strong>Travel in one place</strong><span>Bring your plans and journey essentials together</span></div></div>
      </section>

      <section className="home-intro section reveal">
        <div className="home-intro-kicker"><span className="eyebrow">A world of possibility</span><span className="home-intro-rule"/></div>
        <div className="home-intro-copy"><h2>Not just somewhere to go.<br/><em>Somewhere to feel.</em></h2><p>Great trips start with good decisions. Explore thoughtfully chosen places, practical guides and tools that help you make the most of every mile.</p><Link to="/about" className="home-text-link">The Elsewhere philosophy <ArrowUpRight size={15}/></Link></div>
      </section>

      <section className="section reveal home-destinations">
        <div className="section-heading"><div><div className="eyebrow">The destination edit</div><h2>Places that stay with you.</h2><p>Start with a country. Find the cities, coastlines and corners that make it yours.</p></div><Link to="/destinations" className="text-link">Explore all <ArrowRight size={15}/></Link></div>
        <div className="country-grid">{countries.map((c) => <Link key={c.slug} to="/destinations/$country" params={{ country: c.slug }} className={`country-card ${c.image ? '' : 'plain'}`}>{c.image && <img src={travelImage(c.image)} alt="" loading="lazy" width={500} height={500}/>}<div className="country-label"><h3>{c.flag ? `${c.flag} ` : ''}{c.name}</h3><p>{c.destinations ? `${c.destinations} ${c.destinations === 1 ? 'destination' : 'destinations'}` : c.guides ? `${c.guides} ${c.guides === 1 ? 'guide' : 'guides'}` : 'Destination guide draft'}</p></div></Link>)}</div>
      </section>

      <section className="home-pillars section reveal">
        <div className="section-heading"><div><div className="eyebrow">The whole journey</div><h2>Everything that makes a trip.</h2><p>From the first idea to the details that make it memorable.</p></div><Link to="/travel" className="text-link">Explore marketplace <ArrowRight size={15}/></Link></div>
        <div className="home-pillar-grid">
          <Link to="/flights" className="home-pillar home-pillar-feature"><img src={travelImage('mountains')} alt="" loading="lazy"/><span className="home-pillar-number">01 / GET THERE</span><div><Plane size={22}/><h3>Make the journey part of it.</h3><p>Explore flights, routes and the ways to get around.</p><span className="home-pillar-link">Explore transport <ArrowUpRight size={15}/></span></div></Link>
          <Link to="/stays" className="home-pillar"><span className="home-pillar-number">02 / STAY WELL</span><Building2 size={22}/><h3>Somewhere worth coming back to.</h3><p>Hotels, hostels and places to stay, chosen for more than a nightly rate.</p><span className="home-pillar-link">Find your stay <ArrowUpRight size={15}/></span></Link>
          <Link to="/activities" className="home-pillar"><span className="home-pillar-number">03 / DO MORE</span><Ticket size={22}/><h3>Make room for the unexpected.</h3><p>Experiences, tickets and the places you will talk about afterwards.</p><span className="home-pillar-link">Find experiences <ArrowUpRight size={15}/></span></Link>
          <Link to="/plan" className="home-pillar"><span className="home-pillar-number">04 / BRING IT TOGETHER</span><MapPinned size={22}/><h3>A plan that moves with you.</h3><p>Shape your itinerary, organise the details and keep your trip in view.</p><span className="home-pillar-link">Build your trip <ArrowUpRight size={15}/></span></Link>
        </div>
      </section>

      <section className="section reveal"><div className="section-heading"><div><div className="eyebrow">Find your own rhythm</div><h2>Travel, your way.</h2></div></div>
        <div className="style-tiles">{TRAVEL_STYLES.map((style) => { const Icon = STYLE_ICONS[style]; return <Link key={style} to="/destinations" search={{ style }} className="style-tile"><Icon size={20}/>{style}</Link>; })}</div>
      </section>

      <section className="section reveal" aria-labelledby="discover-more-title">
        <div className="section-heading"><div><div className="eyebrow">Beyond the obvious</div><h2 id="discover-more-title">The details make the difference.</h2><p>Find the right part of your trip, whether you are booking one experience or planning the whole journey.</p></div><Link to="/travel" className="text-link">Open marketplace <ArrowRight size={15}/></Link></div>
        <div className="home-discovery-grid">
          <Link to="/restaurants"><Utensils size={22}/><strong>Food & restaurants</strong><span>Local favourites and dining</span></Link>
          <Link to="/nightlife"><Martini size={22}/><strong>Nightlife & events</strong><span>Clubs, bars and parties</span></Link>
          <Link to="/hidden-gems"><Gem size={22}/><strong>Hidden gems</strong><span>Places beyond the obvious</span></Link>
          <Link to="/tourist-traps"><BadgeCheck size={22}/><strong>Travel tips</strong><span>Avoid common mistakes</span></Link>
          <Link to="/transport"><Car size={22}/><strong>Getting around</strong><span>Trains, transfers and car hire</span></Link>
          <Link to="/plan"><ShieldCheck size={22}/><strong>Travel essentials</strong><span>Insurance, connectivity and checklists</span></Link>
          <Link to="/plan"><CalendarDays size={22}/><strong>Plan your trip</strong><span>Build a checklist and trip draft</span></Link>
          <Link to="/stories"><Compass size={22}/><strong>Free travel guides</strong><span>Explore practical destination inspiration</span></Link>
        </div>
      </section>

      <section className="home-editorial-banner reveal"><div className="home-editorial-image"><img src={travelImage('kyoto')} alt="A quiet traditional street in Kyoto" loading="lazy"/></div><div className="home-editorial-copy"><span className="eyebrow">A little more local</span><h2>Go beyond the guidebook.</h2><p>Find the neighbourhoods, independent places and small discoveries that turn a trip into your story.</p><Link to="/hidden-gems" className="home-text-link">Discover hidden gems <ArrowUpRight size={15}/></Link></div></section>

      <section className="section reveal"><div className="section-heading"><div><div className="eyebrow">Personal travel stories</div><h2>Notes from elsewhere.</h2></div><Link to="/stories" className="text-link">Read the journal <ArrowRight size={15}/></Link></div>
        <div className="story-grid">{(real ? visible.slice(0, 3) : stories.slice(1, 4)).map((story) => <StoryCard key={story.slug} story={story}/>)}</div>
        {!real && <p className="demo-disclaimer">Sample content: these example stories and generated photographs are placeholders until the first real guides are published.</p>}
      </section>

      <section className="section feature reveal" aria-labelledby="stays-title">
        <div className="feature-photo"><img src={travelImage('stays')} alt="A bright boutique hotel room opening onto rooftops and the sea" width={1472} height={1104} loading="lazy"/></div>
        <div><div className="eyebrow">Stay with intention</div><h2 id="stays-title">Stays worth the money.</h2><p>Carefully selected places to stay for every destination, compared on value rather than price alone.</p><ul><li><Check size={16}/>Budget finds, boutique hotels and social hostels</li><li><Check size={16}/>Luxury only where it is worth it</li><li><Check size={16}/>Personal experience and research always labelled</li></ul><Link to="/stays" className="ghost-button">Browse places to stay <ArrowUpRight size={15}/></Link></div>
      </section>

      <section className="section reveal home-plan-invitation"><div className="home-plan-invitation-copy"><div className="eyebrow">Your next journey starts here</div><h2>Good trips begin with <em>a better plan.</em></h2><p>Explore the guides freely, save the ideas that catch your eye and bring the details together in your own trip workspace.</p><div className="home-plan-actions"><Link to="/plan" className="ghost-button">Build your trip <ArrowUpRight size={15}/></Link><Link to="/destinations" className="home-text-link">Browse all destinations <ArrowRight size={15}/></Link></div></div><div className="home-plan-steps"><div><span>01</span><strong>Discover</strong><small>Find places worth going.</small></div><div><span>02</span><strong>Compare</strong><small>Understand your options.</small></div><div><span>03</span><strong>Organise</strong><small>Keep your plans together.</small></div></div></section>
      <NewsletterForm/>
    </div>
  </main>;
}
