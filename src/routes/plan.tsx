import { createFileRoute, Link } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { ArrowUpRight, Bus, CalendarDays, Check, ChevronDown, ChevronUp, ClipboardList, MapPin, Plane, Plus, Scale, Ticket, Trash2, Wallet, X } from 'lucide-react';
import { pageMeta } from '@/lib/page-meta';

export const Route = createFileRoute('/plan')({ head: () => pageMeta('Plan a trip', 'Build an itinerary, organise travel bookings and keep your trip checklist together.'), component: Plan });

const TOOLS = [
  { to: '/flights', icon: Plane, title: 'Flights', text: 'Search flight options and follow your flight journey.' },
  { to: '/compare', icon: Scale, title: 'Compare prices', text: 'Compare available travel prices before you book.' },
  { to: '/transport', icon: Bus, title: 'Getting around', text: 'Airport transfers, public transport, taxis, trains and ferries.' },
  { to: '/destinations', icon: CalendarDays, title: 'Destination guides', text: 'Explore city guides, recommendations and suggested itineraries.' },
] as const;
const DEFAULT_TASKS = ['Choose destination and dates', 'Check passport and entry requirements', 'Compare and book transport', 'Save accommodation options', 'Plan activities and restaurants', 'Arrange airport transfer', 'Check travel insurance and connectivity'];

type Task = { label: string; done: boolean };
type Stop = { id: string; title: string; date: string; time: string; location: string; travel: string; notes: string };
type Booking = { id: string; type: string; provider: string; reference: string; status: string; date: string; link: string };
type Draft = { name: string; destination: string; start: string; end: string; budget: string; notes: string; tasks: Task[]; stops: Stop[]; bookings: Booking[] };
const EMPTY: Draft = { name: '', destination: '', start: '', end: '', budget: '', notes: '', tasks: DEFAULT_TASKS.map((label) => ({ label, done: false })), stops: [], bookings: [] };
const STORAGE_KEY = 'elsewhere-trip-draft-v2';

function Plan() {
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [loaded, setLoaded] = useState(false);
  const [saved, setSaved] = useState(false);
  const [stopForm, setStopForm] = useState(false);
  const [bookingForm, setBookingForm] = useState(false);
  const [stop, setStop] = useState<Omit<Stop, 'id'>>({ title: '', date: '', time: '', location: '', travel: '', notes: '' });
  const [booking, setBooking] = useState<Omit<Booking, 'id'>>({ type: 'Flight', provider: '', reference: '', status: 'Confirmed', date: '', link: '' });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem('elsewhere-trip-draft-v1');
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<Draft>;
        setDraft({
          ...EMPTY, ...parsed,
          tasks: Array.isArray(parsed.tasks) ? parsed.tasks.map((task) => typeof task === 'string' ? ({ label: task, done: false }) : task) : EMPTY.tasks,
          stops: Array.isArray(parsed.stops) ? parsed.stops : [],
          bookings: Array.isArray(parsed.bookings) ? parsed.bookings : [],
        });
      }
    } catch { /* A corrupt local draft should never block trip planning. */ }
    setLoaded(true);
  }, []);

  const update = (key: keyof Pick<Draft, 'name' | 'destination' | 'start' | 'end' | 'budget' | 'notes'>, value: string) => { setDraft((current) => ({ ...current, [key]: value })); setSaved(false); };
  const toggle = (label: string) => { setDraft((current) => ({ ...current, tasks: current.tasks.map((task) => task.label === label ? { ...task, done: !task.done } : task) })); setSaved(false); };
  const addTask = () => { const task = window.prompt('Add a trip task'); if (task?.trim()) { setDraft((current) => ({ ...current, tasks: [...current.tasks, { label: task.trim().slice(0, 100), done: false }] })); setSaved(false); } };
  const addStop = () => {
    if (!stop.title.trim()) return;
    setDraft((current) => ({ ...current, stops: [...current.stops, { ...stop, id: crypto.randomUUID(), title: stop.title.trim() }] }));
    setStop({ title: '', date: '', time: '', location: '', travel: '', notes: '' }); setStopForm(false); setSaved(false);
  };
  const moveStop = (index: number, direction: -1 | 1) => setDraft((currentState) => {
    const next = [...currentState.stops]; const target = index + direction;
    if (target < 0 || target >= next.length) return currentState;
    const movingStop = next[index]; const adjacentStop = next[target];
    if (!movingStop || !adjacentStop) return currentState;
    next[index] = adjacentStop; next[target] = movingStop;
    return { ...currentState, stops: next };
  });
  const addBooking = () => {
    if (!booking.provider.trim() && !booking.reference.trim()) return;
    setDraft((current) => ({ ...current, bookings: [...current.bookings, { ...booking, id: crypto.randomUUID() }] }));
    setBooking({ type: 'Flight', provider: '', reference: '', status: 'Confirmed', date: '', link: '' }); setBookingForm(false); setSaved(false);
  };
  const save = () => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(draft)); localStorage.removeItem('elsewhere-trip-draft-v1'); setSaved(true); } catch { setSaved(false); } };
  const clear = () => { if (window.confirm('Clear this trip draft from this device?')) { localStorage.removeItem(STORAGE_KEY); localStorage.removeItem('elsewhere-trip-draft-v1'); setDraft(EMPTY); setSaved(false); } };
  const completed = draft.tasks.filter((task) => task.done).length;

  return <main className="page-container plan-page">
    <section className="collection-intro"><div className="eyebrow">Your trip workspace</div><h1>Plan the trip. Keep everything together.</h1><p>Create an itinerary, keep booking references in one dashboard and track the essentials. Your draft is saved only on this device; it is not synced to an account or booking provider.</p></section>
    <section className="trip-draft-panel" aria-labelledby="trip-draft-title">
      <div className="trip-draft-heading"><div><div className="eyebrow"><ClipboardList size={14}/> Trip overview</div><h2 id="trip-draft-title">{draft.name || 'Your next trip'}</h2></div><span className="trip-progress">{completed}/{draft.tasks.length} tasks done</span></div>
      <div className="trip-draft-fields">
        <label className="editor-label">Trip name<input value={draft.name} maxLength={100} onChange={(e) => update('name', e.target.value)} placeholder="e.g. Summer in Italy"/></label>
        <label className="editor-label">Destination<input value={draft.destination} maxLength={100} onChange={(e) => update('destination', e.target.value)} placeholder="e.g. Rome and Florence"/></label>
        <label className="editor-label">Start date<input type="date" value={draft.start} onChange={(e) => update('start', e.target.value)}/></label>
        <label className="editor-label">End date<input type="date" min={draft.start || undefined} value={draft.end} onChange={(e) => update('end', e.target.value)}/></label>
        <label className="editor-label">Budget (optional)<input value={draft.budget} maxLength={40} onChange={(e) => update('budget', e.target.value)} placeholder="e.g. €800 per person"/></label>
      </div>
      <label className="editor-label trip-notes">General notes<textarea rows={3} maxLength={2000} value={draft.notes} onChange={(e) => update('notes', e.target.value)} placeholder="Ideas, reminders and important details…"/></label>
    </section>

    <section className="trip-draft-panel trip-itinerary" aria-labelledby="itinerary-title">
      <div className="section-heading"><div><div className="eyebrow"><MapPin size={14}/> Your route</div><h2 id="itinerary-title">Itinerary</h2><p>Add stops in visit order. Use the arrows to rearrange them.</p></div><button type="button" className="text-link" onClick={() => setStopForm((v) => !v)}><Plus size={15}/> Add stop</button></div>
      {stopForm && <div className="trip-entry-form">
        <label className="editor-label">Stop or activity<input autoFocus value={stop.title} maxLength={120} onChange={(e) => setStop({ ...stop, title: e.target.value })} placeholder="e.g. Visit the old town"/></label>
        <label className="editor-label">Date<input type="date" value={stop.date} onChange={(e) => setStop({ ...stop, date: e.target.value })}/></label>
        <label className="editor-label">Time<input type="time" value={stop.time} onChange={(e) => setStop({ ...stop, time: e.target.value })}/></label>
        <label className="editor-label">Address / area<input value={stop.location} maxLength={160} onChange={(e) => setStop({ ...stop, location: e.target.value })} placeholder="Street, neighbourhood or venue"/></label>
        <label className="editor-label">Travel to next stop<input value={stop.travel} maxLength={80} onChange={(e) => setStop({ ...stop, travel: e.target.value })} placeholder="e.g. 20 min by train"/></label>
        <label className="editor-label">Notes<input value={stop.notes} maxLength={240} onChange={(e) => setStop({ ...stop, notes: e.target.value })} placeholder="Tickets, opening hours, reminders"/></label>
        <div className="trip-draft-actions"><button type="button" className="cta-button" onClick={addStop} disabled={!stop.title.trim()}>Add to itinerary</button><button type="button" className="ghost-button" onClick={() => setStopForm(false)}>Cancel</button></div>
      </div>}
      {draft.stops.length ? <ol className="trip-stop-list">{draft.stops.map((item, index) => <li key={item.id} className="trip-stop">
        <span className="trip-stop-number">{index + 1}</span><div className="trip-stop-main"><strong>{item.title}</strong><small>{[item.date, item.time, item.location].filter(Boolean).join(' · ') || 'Details not added'}</small>{item.notes && <p>{item.notes}</p>}{item.travel && <span className="trip-travel-time">Next: {item.travel}</span>}{item.location && <a className="text-link" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.location)}`} target="_blank" rel="noopener noreferrer">Open map <ArrowUpRight size={13}/></a>}</div>
        <div className="trip-stop-actions"><button type="button" aria-label={`Move ${item.title} up`} disabled={index === 0} onClick={() => moveStop(index, -1)}><ChevronUp size={17}/></button><button type="button" aria-label={`Move ${item.title} down`} disabled={index === draft.stops.length - 1} onClick={() => moveStop(index, 1)}><ChevronDown size={17}/></button><button type="button" aria-label={`Remove ${item.title}`} onClick={() => { setDraft((current) => ({ ...current, stops: current.stops.filter((s) => s.id !== item.id) })); setSaved(false); }}><Trash2 size={15}/></button></div>
      </li>)}</ol> : <p className="quiet">No stops yet. Add places, activities and appointments to build your route.</p>}
    </section>

    <section className="trip-draft-panel" aria-labelledby="booking-title">
      <div className="section-heading"><div><div className="eyebrow"><Ticket size={14}/> Trip dashboard</div><h2 id="booking-title">Bookings & confirmations</h2><p>Keep your booking references together. These are personal notes, not live booking status updates.</p></div><button type="button" className="text-link" onClick={() => setBookingForm((v) => !v)}><Plus size={15}/> Add booking</button></div>
      {bookingForm && <div className="trip-entry-form">
        <label className="editor-label">Type<select value={booking.type} onChange={(e) => setBooking({ ...booking, type: e.target.value })}>{['Flight', 'Accommodation', 'Train', 'Ferry', 'Car rental', 'Activity', 'Other'].map((v) => <option key={v}>{v}</option>)}</select></label>
        <label className="editor-label">Provider<input value={booking.provider} maxLength={100} onChange={(e) => setBooking({ ...booking, provider: e.target.value })} placeholder="Airline, hotel or seller"/></label>
        <label className="editor-label">Booking reference<input value={booking.reference} maxLength={100} onChange={(e) => setBooking({ ...booking, reference: e.target.value })} placeholder="Confirmation number"/></label>
        <label className="editor-label">Date<input type="date" value={booking.date} onChange={(e) => setBooking({ ...booking, date: e.target.value })}/></label>
        <label className="editor-label">Status<select value={booking.status} onChange={(e) => setBooking({ ...booking, status: e.target.value })}>{['Pending', 'Confirmed', 'Cancelled', 'Refunded'].map((v) => <option key={v}>{v}</option>)}</select></label>
        <label className="editor-label">Confirmation link (optional)<input type="url" value={booking.link} maxLength={500} onChange={(e) => setBooking({ ...booking, link: e.target.value })} placeholder="https://…"/></label>
        <div className="trip-draft-actions"><button type="button" className="cta-button" onClick={addBooking} disabled={!booking.provider.trim() && !booking.reference.trim()}>Save booking details</button><button type="button" className="ghost-button" onClick={() => setBookingForm(false)}>Cancel</button></div>
      </div>}
      {draft.bookings.length ? <ul className="trip-booking-list">{draft.bookings.map((item) => <li key={item.id}><div><strong>{item.type}{item.provider ? ` · ${item.provider}` : ''}</strong><small>{[item.date, item.reference && `Ref: ${item.reference}`].filter(Boolean).join(' · ')}</small></div><span className={`status-pill ${item.status.toLowerCase()}`}>{item.status}</span>{item.link && /^https:\/\//i.test(item.link) && <a className="text-link" href={item.link} target="_blank" rel="noopener noreferrer">Open <ArrowUpRight size={13}/></a>}<button type="button" aria-label={`Remove booking ${item.provider || item.type}`} onClick={() => { setDraft((current) => ({ ...current, bookings: current.bookings.filter((b) => b.id !== item.id) })); setSaved(false); }}><Trash2 size={15}/></button></li>)}</ul> : <p className="quiet">No booking details added yet.</p>}
    </section>

    <section className="trip-draft-panel" aria-labelledby="checklist-title">
      <div className="section-heading"><div><div className="eyebrow">Before you go</div><h2 id="checklist-title">Trip checklist</h2></div><button type="button" className="text-link" onClick={addTask}>Add task <ArrowUpRight size={14}/></button></div>
      <div className="trip-checklist">
        {draft.tasks.map((task, index) => <div className={task.done ? 'trip-check-item is-done' : 'trip-check-item'} key={`${task.label}-${index}`}><label><input type="checkbox" checked={task.done} onChange={() => toggle(task.label)}/><span>{task.label}</span></label><button type="button" aria-label={`Remove ${task.label}`} onClick={() => { setDraft((current) => ({ ...current, tasks: current.tasks.filter((_, i) => i !== index) })); setSaved(false); }}><X size={14}/></button></div>)}
        {draft.tasks.length === 0 && <p className="quiet">No tasks yet. Add one when you need it.</p>}
      </div>
      <div className="trip-draft-actions"><button type="button" className="cta-button" onClick={save} disabled={!loaded}><Check size={16}/> Save trip on this device</button><button type="button" className="ghost-button" onClick={clear}>Clear trip</button>{saved && <span role="status" className="trip-saved">Saved on this device</span>}</div>
    </section>
    <section className="section"><div className="section-heading"><div><div className="eyebrow">Plan with Elsewhere</div><h2>Tools for every stage</h2></div></div><div className="hub-tiles">{TOOLS.map((t) => <Link key={t.to} to={t.to} className="hub-tile"><t.icon size={26}/><h2>{t.title}</h2><p>{t.text}</p><span className="text-link">Open <ArrowUpRight size={14}/></span></Link>)}</div></section>
    <section className="section"><div className="section-heading"><div><div className="eyebrow">Keep exploring</div><h2>Save ideas for later</h2><p>Browse destinations and save places you want to include in your trip.</p></div><Link to="/saved" className="text-link">View saved places <ArrowUpRight size={14}/></Link></div></section>
  </main>;
}
