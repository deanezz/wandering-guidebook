import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { Check, Plus } from 'lucide-react';

type TripDraft = {
  name?: string; destination?: string; start?: string; end?: string; budget?: string; notes?: string;
  stops?: Array<{ id: string; title: string; date: string; time: string; location: string; category: string; notes: string; duration: string }>;
  bookings?: unknown[]; tasks?: unknown[]; expenses?: unknown[];
};

export function AddToTripButton({ item }: { item: { id: string; name: string; city: string; country: string; address?: string; kind: string; category: string; summary?: string } }) {
  const [added, setAdded] = useState(false);
  function add() {
    try {
      const key = 'elsewhere-trip-draft-v2';
      const raw = localStorage.getItem(key);
      const trip = (raw ? JSON.parse(raw) : {}) as TripDraft;
      const stops = Array.isArray(trip.stops) ? trip.stops : [];
      if (stops.some((stop) => stop.id === `pick-${item.id}`)) { setAdded(true); return; }
      const category = item.kind === 'stay' ? 'Hotel' : item.kind === 'restaurant' ? 'Restaurant' : item.kind === 'transport' ? 'Transport' : 'Activity';
      const stop = {
        id: `pick-${item.id}`, title: item.name, date: '', time: '',
        location: [item.address, item.city, item.country].filter(Boolean).join(', '),
        category, notes: [item.category, item.summary].filter(Boolean).join(' · '),
        duration: '1 hour',
      };
      localStorage.setItem(key, JSON.stringify({ ...trip, destination: trip.destination || [item.city, item.country].filter(Boolean).join(', '), stops: [...stops, stop], bookings: Array.isArray(trip.bookings) ? trip.bookings : [], tasks: Array.isArray(trip.tasks) ? trip.tasks : [], expenses: Array.isArray(trip.expenses) ? trip.expenses : [] }));
      window.dispatchEvent(new CustomEvent('trip-draft-updated'));
      setAdded(true);
    } catch {
      setAdded(false);
    }
  }
  return <span className="add-to-trip-action">
    <button type="button" className="add-to-trip-button" onClick={add} aria-label={added ? `${item.name} added to trip` : `Add ${item.name} to trip itinerary`}>
      {added ? <Check size={14}/> : <Plus size={14}/>} {added ? 'Added to trip' : 'Add to trip'}
    </button>
    {added && <Link to="/plan" className="add-to-trip-open">View itinerary <span aria-hidden="true">→</span></Link>}
  </span>;
}
