import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { Check, ChevronDown, LoaderCircle, Plus, Users } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useSession } from '@/hooks/use-session';

type TripDraft = {
  name?: string; destination?: string; start?: string; end?: string; budget?: string; notes?: string;
  stops?: Array<{ id: string; title: string; date: string; time: string; location: string; category: string; notes: string; duration: string }>;
  bookings?: unknown[]; tasks?: unknown[]; expenses?: unknown[];
};
type SharedTrip = { id: string; name: string; destination: string; owner_id: string; };

export function AddToTripButton({ item }: { item: { id: string; name: string; city: string; country: string; address?: string; kind: string; category: string; summary?: string } }) {
  const { user } = useSession();
  const [added, setAdded] = useState(false);
  const [sharedOpen, setSharedOpen] = useState(false);
  const [sharedTrips, setSharedTrips] = useState<SharedTrip[]>([]);
  const [sharedLoading, setSharedLoading] = useState(false);
  const [savingTripId, setSavingTripId] = useState('');
  const [sharedMessage, setSharedMessage] = useState('');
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
    } catch { setAdded(false); }
  }
  async function openSharedTrips() {
    setSharedOpen((open) => !open);
    if (sharedTrips.length || sharedLoading) return;
    if (!user) return;
    setSharedLoading(true); setSharedMessage('');
    const { data: memberships, error: membershipError } = await supabase
      .from('trip_members').select('trip_id,role').eq('user_id', user.id);
    if (membershipError) {
      setSharedMessage('Your shared trips could not be loaded. Please try again.');
      setSharedLoading(false);
      return;
    }
    const editableIds = new Set((memberships ?? [])
      .filter((member) => member.role === 'owner' || member.role === 'editor')
      .map((member) => member.trip_id));
    if (editableIds.size === 0) {
      setSharedTrips([]);
      setSharedLoading(false);
      return;
    }
    const { data, error } = await supabase.from('trips')
      .select('id,name,destination,owner_id')
      .in('id', [...editableIds])
      .order('updated_at', { ascending: false }).limit(50);
    if (error) setSharedMessage('Your shared trips could not be loaded. Please try again.');
    else setSharedTrips((data ?? []) as SharedTrip[]);
    setSharedLoading(false);
  }
  async function addToSharedTrip(trip: SharedTrip) {
    if (!user || savingTripId) return;
    setSavingTripId(trip.id); setSharedMessage('');
    const { count, error: countError } = await supabase.from('trip_items').select('id', { count: 'exact', head: true }).eq('trip_id', trip.id);
    if (countError) { setSharedMessage('Could not check this itinerary. Please try again.'); setSavingTripId(''); return; }
    const category = item.kind === 'stay' ? 'Hotel' : item.kind === 'restaurant' ? 'Restaurant' : item.kind === 'transport' ? 'Transport' : 'Activity';
    const location = [item.address, item.city, item.country].filter(Boolean).join(', ');
    const { error } = await supabase.from('trip_items').insert({
      trip_id: trip.id, created_by: user.id, title: item.name, kind: 'stop',
      day: null, start_time: null, location, notes: [item.category, item.summary].filter(Boolean).join(' · '),
      position: count ?? 0,
    });
    if (error) setSharedMessage('Could not add this to that shared trip. Check that you have edit access.');
    else setSharedMessage(`Added to ${trip.name}.`);
    setSavingTripId('');
  }
  return <span className="add-to-trip-action">
    <button type="button" className="add-to-trip-button" onClick={add} aria-label={added ? `${item.name} added to trip` : `Add ${item.name} to trip itinerary`}>
      {added ? <Check size={14}/> : <Plus size={14}/>} {added ? 'Added to trip' : 'Add to trip'}
    </button>
    {added && <Link to="/plan" className="add-to-trip-open">View itinerary <span aria-hidden="true">→</span></Link>}
    {user && <span className="add-to-trip-shared">
      <button type="button" className="add-to-trip-shared-toggle" onClick={() => void openSharedTrips()} aria-expanded={sharedOpen}>
        <Users size={13}/> Add to shared trip <ChevronDown size={13}/>
      </button>
      {sharedOpen && <span className="add-to-trip-shared-menu">
        {sharedLoading ? <span className="add-to-trip-shared-status"><LoaderCircle size={13}/> Loading trips…</span> : sharedTrips.length ? sharedTrips.map((trip) => <button type="button" key={trip.id} disabled={!!savingTripId} onClick={() => void addToSharedTrip(trip)}>{savingTripId === trip.id ? 'Adding…' : trip.name}<small>{trip.destination || 'Destination not set'}</small></button>) : <span className="add-to-trip-shared-status">No editable shared trips yet. <Link to="/trips">Create one</Link> or ask an owner for editor access.</span>}
        {sharedMessage && <span className="add-to-trip-shared-status" role="status">{sharedMessage}</span>}
      </span>}
    </span>}
  </span>;
}
