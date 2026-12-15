import { createFileRoute } from '@tanstack/react-router';
import { ArrowRight, ArrowUpRight, BedDouble, Bus, CalendarDays, Car, Compass, MapPin, Music2, Plane, Ship, Sparkles, Utensils, Ticket, TrainFront } from 'lucide-react';
import { pageMeta } from '@/lib/page-meta';

export const Route = createFileRoute('/travel')({
  head: () => pageMeta('Travel marketplace', 'Discover stays, transport, activities, nightlife and places to eat. One place to plan your trip.'),
  component: TravelMarketplace,
});

const categories = [
  { title: 'Hotels & stays', description: 'Hotels, apartments, villas, resorts and hostels.', href: '/stays', label: 'Explore stays', Icon: BedDouble, state: 'Explore recommendations' },
  { title: 'Flights', description: 'Compare flight options and continue to trusted providers.', href: '/flights', label: 'Search flights', Icon: Plane, state: 'Compare providers' },
  { title: 'Trains, buses & transfers', description: 'Plan how to get to your destination and around it.', href: '/transport', label: 'Explore transport', Icon: Bus, state: 'Explore recommendations' },
  { title: 'Tours & activities', description: 'Attractions, excursions, tickets and local experiences.', href: '/activities', label: 'Explore activities', Icon: Ticket, state: 'Explore recommendations' },
  { title: 'Nightlife & events', description: 'Clubs, parties, festivals, concerts and social experiences.', href: '/nightlife', label: 'Explore nightlife', Icon: Music2, state: 'Explore recommendations' },
  { title: 'Restaurants', description: 'Food spots, local favourites and dining experiences.', href: '/restaurants', label: 'Explore restaurants', Icon: Utensils, state: 'Explore recommendations' },
];

function TravelMarketplace() {
  return (
    <main className="page-container marketplace-page">
      <section className="marketplace-hero">
        <div className="eyebrow"><Sparkles size={14}/> The journey starts here</div>
        <h1>Everything for your next trip.</h1>
        <p className="marketplace-lede">Discover where to stay, how to get there and what to experience. Bring the pieces of your trip together in one place.</p>
        <div className="marketplace-search-panel">
          <label className="marketplace-search-field">
            <span><MapPin size={16}/> Destination</span>
            <input aria-label="Destination" placeholder="Where do you want to go?" />
          </label>
          <label className="marketplace-search-field">
            <span><CalendarDays size={16}/> Dates</span>
            <input aria-label="Travel dates" placeholder="Add your dates" />
          </label>
          <label className="marketplace-search-field">
            <span><Compass size={16}/> Travellers</span>
            <input aria-label="Travellers" placeholder="2 travellers" />
          </label>
          <a className="cta-button marketplace-search-cta" href="/destinations">Explore destinations <ArrowRight size={16}/></a>
        </div>
        <p className="marketplace-note">Start with destination discovery and curated recommendations. Live supplier availability and in-app bookings will appear as partner integrations are approved and connected.</p>
      </section>

      <section className="marketplace-section">
        <div className="section-heading">
          <div><div className="eyebrow">Explore the marketplace</div><h2>Every part of your trip</h2></div>
          <span className="marketplace-section-note">One travel workspace</span>
        </div>
        <div className="marketplace-grid">
          {categories.map(({ title, description, href, label, Icon, state }) => (
            <article className="marketplace-card" key={title}>
              <div className="marketplace-card-icon"><Icon size={23}/></div>
              <div className="marketplace-card-copy">
                <h3>{title}</h3>
                <p>{description}</p>
                <span className="marketplace-state">{state}</span>
              </div>
              <a className="marketplace-card-link" href={href}>{label} <ArrowUpRight size={15}/></a>
            </article>
          ))}
        </div>
      </section>

      <section className="marketplace-trip-panel">
        <div className="marketplace-trip-icon"><CalendarDays size={25}/></div>
        <div>
          <div className="eyebrow">Your trip, organised</div>
          <h2>A clearer way to plan.</h2>
          <p>Save places and recommendations as you explore. The next stage is bringing supplier bookings, confirmations and itinerary details into one trip dashboard.</p>
        </div>
        <a className="ghost-button" href="/plan">Start planning <ArrowRight size={15}/></a>
      </section>

      <section className="marketplace-trust">
        <div><TrainFront size={19}/><span>Compare travel options</span></div>
        <div><Ship size={19}/><span>Discover local experiences</span></div>
        <div><Car size={19}/><span>Build a trip that fits you</span></div>
      </section>
    </main>
  );
}
