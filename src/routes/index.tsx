import { createFileRoute, Link } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { ArrowRight, ArrowUpRight, BadgeCheck, Building2, Check, Compass, Globe2, Heart, MapPin, Mountain, Palmtree, Plane, Sparkles, Ticket, Utensils } from 'lucide-react';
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

export const Route = createFileRoute('/')({
  loader: ({ context }) => Promise.all([
    context.queryClient.ensureQueryData(publishedOptions()),
    context.queryClient.ensureQueryData(countriesOptions()),
  ]),
  head: () => pageMeta(
    'Find your kind of elsewhere.',
    'Travel inspiration, destination guides and practical tools to plan a more rewarding journey.',
  ),
  component: Index,
  errorComponent: LoadError,
  notFoundComponent: MissingStory,
});

const STYLE_ICONS = {
  'Beach holidays': Palmtree,
  'City breaks': Building2,
  Adventure: Mountain,
  Nightlife: Sparkles,
  'Budget travel': Compass,
  'Luxury travel': Heart,
  Couples: Heart,
  'Solo travel': Compass,
  'Group travel': Globe2,
} as const;

function Index() {
  const { data: published } = useSuspenseQuery(publishedOptions());
  const { data: clubCountries } = useSuspenseQuery(countriesOptions());
  const hasPublishedStories = published.length > 0;
  const visibleStories = hasPublishedStories ? published : stories;
  const featuredStory = visibleStories[0];
  const countries = countryCards(
    clubCountries,
    visibleStories.map((story) => ({
      country: ('country' in story && story.country) || story.destination,
      region: story.region,
      image: story.image,
    })),
  ).slice(0, 6);

  return (
    <main className="home-redesign">
      <section className="home-editorial-hero" aria-labelledby="home-title">
        <img
          className="home-editorial-image"
          src={travelImage('amalfi')}
          alt="Colourful coastal buildings overlooking the Mediterranean Sea"
          width={1792}
          height={1008}
          fetchPriority="high"
        />
        <div className="home-editorial-shade" />
        <div className="home-editorial-content">
          <div className="home-editorial-copy">
            <span className="home-kicker"><Globe2 size={14} /> THE TRAVEL CLUB BUILT ON REAL TRIPS</span>
            <h1 id="home-title">The world is wide.<br /><em>Make it yours.</em></h1>
            <p>Find places worth going, experiences worth remembering, and the details that make a trip feel effortless.</p>
            <div className="home-editorial-actions">
              <Link to="/destinations" className="home-primary-link">Explore destinations <ArrowRight size={17} /></Link>
              <Link to="/travel" className="home-text-link">Discover the marketplace <ArrowUpRight size={16} /></Link>
            </div>
          </div>
          <div className="home-search-panel">
            <div className="home-search-heading">
              <div><span className="home-search-eyebrow">YOUR NEXT CHAPTER</span><h2>Where to?</h2></div>
              <span className="home-search-icon"><MapPin size={18} /></span>
            </div>
            <DestinationSearch countries={clubCountries} />
            <div className="home-search-foot"><span>Start with a place. We’ll help with the rest.</span><span><Check size={13} /> Free to explore</span></div>
          </div>
        </div>
        <div className="home-hero-caption"><span>01 / FIND YOUR ELSEWHERE</span><span>INSPIRATION FOR THE JOURNEY AHEAD</span></div>
      </section>

      <div className="page-container home-content">
        <section className="home-proof-row" aria-label="About Elsewhere">
          <div><span className="home-proof-icon"><Globe2 size={19} /></span><p><strong>{COUNTRIES_TRAVELLED} countries</strong><span>first-hand travel perspective</span></p></div>
          <div><span className="home-proof-icon"><BadgeCheck size={19} /></span><p><strong>Thoughtfully selected</strong><span>guides, stays and experiences</span></p></div>
          <div><span className="home-proof-icon"><Heart size={19} /></span><p><strong>Travel with intention</strong><span>more meaning, less guesswork</span></p></div>
        </section>

        <section className="home-section home-destinations-section">
          <div className="home-section-heading">
            <div><span className="home-overline">A GOOD PLACE TO BEGIN</span><h2>Somewhere is calling.</h2><p>From familiar favourites to somewhere completely new.</p></div>
            <Link to="/destinations" className="home-section-link">All destinations <ArrowUpRight size={16} /></Link>
          </div>
          <div className="home-destination-grid">
            {countries.map((country, index) => (
              <Link key={country.slug} to="/destinations/$country" params={{ country: country.slug }} className={`home-destination-card home-destination-card-${index + 1}`}>
                {country.image && <img src={travelImage(country.image)} alt="" loading="lazy" width={700} height={850} />}
                <span className="home-destination-shade" />
                <span className="home-destination-copy"><span>{country.flag || 'EXPLORE'}</span><strong>{country.name}</strong><small>{country.destinations ? `${country.destinations} ${country.destinations === 1 ? 'destination' : 'destinations'}` : country.guides ? `${country.guides} ${country.guides === 1 ? 'guide' : 'guides'}` : 'Destination guide in progress'}</small></span>
                <span className="home-destination-arrow"><ArrowUpRight size={18} /></span>
              </Link>
            ))}
          </div>
        </section>

        <section className="home-style-band">
          <div><span className="home-overline">TRAVEL YOUR WAY</span><h2>Not just where.<br /><em>How you want to feel.</em></h2><p>Find inspiration that fits the kind of journey you have in mind.</p></div>
          <div className="home-style-grid">
            {TRAVEL_STYLES.map((style) => {
              const Icon = STYLE_ICONS[style];
              return <Link key={style} to="/destinations" search={{ style }}><Icon size={19} /><span>{style}</span><ArrowUpRight size={14} /></Link>;
            })}
          </div>
        </section>

        <section className="home-section home-journey-section">
          <div className="home-section-heading">
            <div><span className="home-overline">THE WHOLE JOURNEY, IN ONE PLACE</span><h2>Make every part count.</h2><p>Inspiration and practical travel tools, from the first idea to the journey home.</p></div>
            <Link to="/travel" className="home-section-link">Explore the marketplace <ArrowUpRight size={16} /></Link>
          </div>
          <div className="home-journey-grid">
            <Link to="/flights"><span className="home-journey-icon"><Plane size={22} /></span><strong>Flights</strong><small>Explore routes and plan how to get there.</small><ArrowUpRight size={16} /></Link>
            <Link to="/stays"><span className="home-journey-icon"><Building2 size={22} /></span><strong>Places to stay</strong><small>Hotels, hostels and places with character.</small><ArrowUpRight size={16} /></Link>
            <Link to="/activities"><span className="home-journey-icon"><Ticket size={22} /></span><strong>Things to do</strong><small>Experiences, attractions and local discoveries.</small><ArrowUpRight size={16} /></Link>
            <Link to="/restaurants"><span className="home-journey-icon"><Utensils size={22} /></span><strong>Food & drink</strong><small>Restaurants and the flavours of a place.</small><ArrowUpRight size={16} /></Link>
          </div>
        </section>

        <section className="home-story-feature">
          <div className="home-story-image">
            <img src={travelImage(featuredStory?.image || 'mountains')} alt={featuredStory?.title || 'A scenic travel landscape'} loading="lazy" width={1100} height={900} />
            <span>THE ELSEWHERE JOURNAL</span>
          </div>
          <div className="home-story-copy">
            <span className="home-overline">NOT JUST A CHECKLIST</span>
            <h2>Go beyond<br /><em>the obvious.</em></h2>
            <p>Thoughtful guides, honest travel stories and the little details that turn a destination into a memory.</p>
            <Link to="/stories" className="home-primary-link">Read the journal <ArrowRight size={17} /></Link>
            {!hasPublishedStories && <small className="home-sample-note">Sample stories are illustrative placeholders until real guides are published.</small>}
          </div>
        </section>

        <section className="home-section home-stories-section">
          <div className="home-section-heading">
            <div><span className="home-overline">FIELD NOTES</span><h2>Stories for the curious.</h2></div>
            <Link to="/stories" className="home-section-link">All stories <ArrowUpRight size={16} /></Link>
          </div>
          <div className="story-grid">{(hasPublishedStories ? visibleStories.slice(0, 3) : stories.slice(1, 4)).map((story) => <StoryCard key={story.slug} story={story} />)}</div>
          {!hasPublishedStories && <p className="demo-disclaimer">Sample content: these example stories and generated photographs are placeholders until the first real guides are published.</p>}
        </section>

        <section className="home-membership">
          <div><span className="home-overline">A LITTLE MORE FROM EVERY JOURNEY</span><h2>Travel better,<br /><em>together.</em></h2><p>Explore freely, or join the club for more considered recommendations and insider guides.</p><Link to="/membership" className="home-membership-link">Discover membership <ArrowRight size={16} /></Link></div>
          <AccessLevels />
        </section>
        <NewsletterForm />
      </div>
    </main>
  );
}
