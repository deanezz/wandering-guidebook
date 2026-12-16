import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useState, type FormEvent } from 'react';
import { ArrowRight, ArrowUpRight, BedDouble, Bus, Car, Compass, MapPin, Music2, Plane, Ship, Sparkles, Utensils, Ticket, TrainFront, Wifi, ShieldCheck, Users, Search } from 'lucide-react';
import { pageMeta } from '@/lib/page-meta';

export const Route = createFileRoute('/travel')({
  head: () => pageMeta('Travel marketplace', 'Discover and compare individual travel experiences or organise an entire trip. Stays, transport, tours, nightlife, dining and travel essentials for every budget.'),
  component: TravelMarketplace,
});

const categories = [
  { title: 'Hotels & stays', description: 'Hostels, apartments, boutique hotels, villas and luxury resorts.', href: '/stays', label: 'Explore stays', Icon: BedDouble, state: 'Explore recommendations', value: 'stays' },
  { title: 'Flights', description: 'Compare flight options and continue to trusted providers.', href: '/flights', label: 'Search flights', Icon: Plane, state: 'Compare providers', value: 'flights' },
  { title: 'Trains, buses & transfers', description: 'Rail, coaches, car hire, airport pickups and local transport.', href: '/transport', label: 'Explore transport', Icon: Bus, state: 'Explore recommendations', value: 'transport' },
  { title: 'Tours & activities', description: 'Book one excursion, attraction ticket or a full day of experiences.', href: '/activities', label: 'Explore activities', Icon: Ticket, state: 'Explore recommendations', value: 'activities' },
  { title: 'Nightlife & events', description: 'Club entry, beach clubs, festivals, concerts and event tickets.', href: '/nightlife', label: 'Explore nightlife', Icon: Music2, state: 'Explore recommendations', value: 'nightlife' },
  { title: 'Restaurants', description: 'Find local favourites, dining experiences and reservations.', href: '/restaurants', label: 'Explore restaurants', Icon: Utensils, state: 'Explore recommendations', value: 'restaurants' },
  { title: 'Car hire & road trips', description: 'Compare ways to get around, from a city rental to a longer road trip.', href: '/transport', label: 'Explore options', Icon: Car, state: 'Explore recommendations', value: 'transport' },
  { title: 'Travel essentials', description: 'Discover useful extras such as eSIMs, insurance and airport services.', href: '/plan', label: 'Explore planning', Icon: Wifi, state: 'Partner services planned', value: 'essentials' },
  { title: 'Creator reviews', description: 'Discover places and experiences through real travel stories and recommendations.', href: '/creators', label: 'Explore creators', Icon: Users, state: 'Programme preview', value: 'creators' },
] as const;

const destinations = [
  { value: 'all', label: 'Anywhere' },
  { value: 'Europe', label: 'Europe' },
  { value: 'Italy', label: 'Italy' },
  { value: 'Portugal', label: 'Portugal' },
  { value: 'Spain', label: 'Spain' },
  { value: 'France', label: 'France' },
  { value: 'Greece', label: 'Greece' },
];

function TravelMarketplace() {
  const navigate = useNavigate();
  const [destination, setDestination] = useState('all');
  const [category, setCategory] = useState('all');
  const [budget, setBudget] = useState('');
  const [message, setMessage] = useState('');

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage('');
    const selected = categories.find((item) => item.value === category);
    if (!selected || category === 'all') {
      void navigate({ to: '/destinations' });
      return;
    }
    if (category === 'flights' || category === 'essentials' || category === 'creators') {
      void navigate({ to: selected.href });
      return;
    }
    const search = {
      ...(destination !== 'all' ? { city: destination } : {}),
      ...(budget && Number(budget) > 0 ? { budget } : {}),
    };
    void navigate({ to: selected.href as '/stays' | '/transport' | '/activities' | '/nightlife' | '/restaurants', search });
  }

  return (
    <main className="page-container marketplace-page">
      <section className="marketplace-hero">
        <div className="eyebrow"><Sparkles size={14}/> One platform. Every kind of trip.</div>
        <h1>Travel your way. Find more for less.</h1>
        <p className="marketplace-lede">From one local tour or nightclub ticket to a complete luxury holiday, discover, compare and organise travel experiences for every budget.</p>
        <form className="marketplace-search-panel" onSubmit={submitSearch}>
          <label className="marketplace-search-field">
            <span><MapPin size={16}/> Destination</span>
            <select aria-label="Destination" value={destination} onChange={(event) => setDestination(event.target.value)}>
              {destinations.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
            </select>
          </label>
          <label className="marketplace-search-field">
            <span><Compass size={16}/> What do you need?</span>
            <select aria-label="Travel category" value={category} onChange={(event) => setCategory(event.target.value)}>
              <option value="all">Explore everything</option>
              {categories.map((item) => <option key={item.value + item.title} value={item.value}>{item.title}</option>)}
            </select>
          </label>
          <label className="marketplace-search-field">
            <span><Search size={16}/> Maximum budget (optional)</span>
            <input aria-label="Maximum budget in euros" type="number" min="1" max="100000" step="1" inputMode="numeric" placeholder="e.g. 100 €" value={budget} onChange={(event) => setBudget(event.target.value)} />
          </label>
          <button className="cta-button marketplace-search-cta" type="submit">Search marketplace <ArrowRight size={16}/></button>
        </form>
        {message && <p role="status" className="marketplace-note">{message}</p>}
        <p className="marketplace-note">Search currently filters existing curated recommendations where supported. Flight searches use the flight comparison page. Live supplier inventory, live availability and in-app bookings require approved partner integrations and are not yet active.</p>
      </section>

      <section className="marketplace-section">
        <div className="section-heading">
          <div><div className="eyebrow">Explore the marketplace</div><h2>One booking or the whole journey</h2></div>
          <span className="marketplace-section-note">For every budget and travel style</span>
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
        <div className="marketplace-trip-icon"><ShieldCheck size={25}/></div>
        <div>
          <div className="eyebrow">Compare before you book</div>
          <h2>Better value, clearly explained.</h2>
          <p>Our long-term goal is to bring direct supplier offers and authorised booking partners together, so customers can compare equivalent experiences, total prices and terms. No invented discounts or unverified availability.</p>
        </div>
        <a className="ghost-button" href="/compare">Compare prices <ArrowRight size={15}/></a>
      </section>

      <section className="marketplace-trip-panel">
        <div className="marketplace-trip-icon"><TrainFront size={25}/></div>
        <div>
          <div className="eyebrow">Your trip, organised</div>
          <h2>Book one thing. Or bring it all together.</h2>
          <p>Save places and recommendations as you explore. The next stage is bringing supported supplier bookings, confirmations and itinerary details into one trip dashboard.</p>
        </div>
        <a className="ghost-button" href="/plan">Start planning <ArrowRight size={15}/></a>
      </section>

      <section className="marketplace-trust">
        <div><TrainFront size={19}/><span>Budget to luxury</span></div>
        <div><Ship size={19}/><span>Individual experiences welcome</span></div>
        <div><Compass size={19}/><span>One place to discover more</span></div>
      </section>
    </main>
  );
}
