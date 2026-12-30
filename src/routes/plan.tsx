import { createFileRoute, Link } from '@tanstack/react-router';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, BedDouble, Bus, CalendarDays, Check, CheckCircle2, Circle, Compass, Download, FileText, MapPin, MoreHorizontal, Plane, Plus, Share2, Sparkles, Ticket, Trash2, Utensils, Upload, Wallet, Users, X } from 'lucide-react';
import { pageMeta } from '@/lib/page-meta';
import { travelImage } from '@/lib/travel-images';
import { summarizeTripBudget } from '@/lib/trip-budget';
import './trip-workspace.css';

export const Route = createFileRoute('/plan')({
  head: () => pageMeta('Your trip workspace', 'Plan each day, organise your bookings and keep every travel detail together.'),
  component: Plan,
});

type Stop = { id: string; title: string; date: string; time: string; location: string; category: string; notes: string; duration: string };
type Booking = { id: string; type: string; provider: string; reference: string; date: string; status: string };
type Task = { id: string; label: string; done: boolean };
type Expense = { id: string; label: string; category: string; amount: number; paidBy: string };
type PackingItem = { id: string; label: string; category: string; packed: boolean };
type Draft = { name: string; destination: string; start: string; end: string; budget: string; currency: string; travellers: string; notes: string; stops: Stop[]; bookings: Booking[]; tasks: Task[]; expenses: Expense[]; packingItems: PackingItem[] };
const DEFAULT_TASKS = ['Check passport and entry requirements', 'Arrange travel insurance', 'Confirm transport', 'Save accommodation details', 'Plan activities and dining', 'Arrange airport transfer', 'Download offline essentials'];
const EMPTY: Draft = { name: '', destination: '', start: '', end: '', budget: '', currency: 'EUR', travellers: '1', notes: '', stops: [], bookings: [], tasks: DEFAULT_TASKS.map((label) => ({ id: crypto.randomUUID(), label, done: false })), expenses: [], packingItems: [] };
const KEY = 'elsewhere-trip-draft-v2';
const TYPES = ['Activity', 'Restaurant', 'Hotel', 'Flight', 'Transport', 'Other'];
const ICONS = { Activity: Ticket, Restaurant: Utensils, Hotel: BedDouble, Flight: Plane, Transport: Bus, Other: MapPin } as const;
const fmt = (date: string) => date ? new Date(date + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) : 'Unscheduled';
const localDateKey = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

function downloadText(filename: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

function escapeIcs(value: string) {
  return value.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
}

function calendarDate(date: string, time?: string) {
  return time ? date.replace(/-/g, '') + 'T' + time.replace(':', '') + '00' : date.replace(/-/g, '');
}


function parseTripBackup(raw: string): Draft {
  const payload: unknown = JSON.parse(raw);
  if (!payload || typeof payload !== 'object' || !('format' in payload) || payload.format !== 'elsewhere-trip-backup' || !('trip' in payload)) {
    throw new Error('This is not an Elsewhere trip backup.');
  }
  const value = payload.trip;
  if (!value || typeof value !== 'object') throw new Error('The trip backup is damaged.');
  const candidate = value as Partial<Draft>;
  const fields = ['name', 'destination', 'start', 'end', 'budget', 'notes'] as const;
  for (const field of fields) if (candidate[field] !== undefined && typeof candidate[field] !== 'string') throw new Error('The trip backup contains invalid details.');
  if (!Array.isArray(candidate.stops) || !Array.isArray(candidate.bookings) || !Array.isArray(candidate.tasks)) throw new Error('The trip backup is missing itinerary data.');
  if (candidate.stops.length > 500 || candidate.bookings.length > 200 || candidate.tasks.length > 300 || (Array.isArray(candidate.expenses) && candidate.expenses.length > 500) || (Array.isArray(candidate.packingItems) && candidate.packingItems.length > 500)) throw new Error('The trip backup is larger than the supported limit.');
  const record = (item: unknown): item is Record<string, unknown> => !!item && typeof item === 'object';
  const isText = (item: unknown) => typeof item === 'string' && item.length <= 2000;
  const stops = candidate.stops.filter((item): item is Stop => record(item) && (['id', 'title', 'date', 'time', 'location', 'category', 'notes', 'duration'] as const).every((key) => isText(item[key])));
  const bookings = candidate.bookings.filter((item): item is Booking => record(item) && (['id', 'type', 'provider', 'reference', 'date', 'status'] as const).every((key) => isText(item[key])));
  const tasks = candidate.tasks.filter((item): item is Task => record(item) && isText(item.id) && isText(item.label) && typeof item.done === 'boolean');
  const rawExpenses = Array.isArray(candidate.expenses) ? candidate.expenses : [];
  const expenses = rawExpenses.filter((item): item is Expense => record(item) && isText(item.id) && isText(item.label) && isText(item.category) && typeof item.amount === 'number' && Number.isFinite(item.amount) && item.amount >= 0 && isText(item.paidBy));
  const rawPackingItems = Array.isArray(candidate.packingItems) ? candidate.packingItems : [];
  const packingItems = rawPackingItems.filter((item): item is PackingItem => record(item) && isText(item.id) && isText(item.label) && isText(item.category) && typeof item.packed === 'boolean');
  if (stops.length !== candidate.stops.length || bookings.length !== candidate.bookings.length || tasks.length !== candidate.tasks.length || expenses.length !== rawExpenses.length || packingItems.length !== rawPackingItems.length) throw new Error('The trip backup contains invalid entries.');
  return { ...EMPTY, ...candidate, stops, bookings, tasks, expenses, packingItems };
}

function createTripCalendar(trip: Draft) {
  const durationMinutes: Record<string, number> = { '30 minutes': 30, '1 hour': 60, '2 hours': 120, 'Half day': 240, 'Full day': 480, Overnight: 720 };
  const events = trip.stops.filter((stop) => stop.date).map((stop) => {
    const lines = ['BEGIN:VEVENT', 'UID:' + escapeIcs(stop.id) + '@elsewhere', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''), 'SUMMARY:' + escapeIcs(stop.title)];
    if (stop.time) {
      const startAt = new Date(stop.date + 'T' + stop.time + ':00');
      const endAt = new Date(startAt.getTime() + (durationMinutes[stop.duration] ?? 60) * 60000);
      const endDate = endAt.getFullYear().toString().padStart(4, '0') + '-' + String(endAt.getMonth() + 1).padStart(2, '0') + '-' + String(endAt.getDate()).padStart(2, '0');
      const endTime = String(endAt.getHours()).padStart(2, '0') + ':' + String(endAt.getMinutes()).padStart(2, '0');
      lines.push('DTSTART:' + calendarDate(stop.date, stop.time), 'DTEND:' + calendarDate(endDate, endTime));
    } else {
      const next = new Date(stop.date + 'T12:00:00');
      next.setDate(next.getDate() + 1);
      const endDate = next.getFullYear().toString().padStart(4, '0') + String(next.getMonth() + 1).padStart(2, '0') + String(next.getDate()).padStart(2, '0');
      lines.push('DTSTART;VALUE=DATE:' + calendarDate(stop.date), 'DTEND;VALUE=DATE:' + endDate);
    }
    if (stop.location) lines.push('LOCATION:' + escapeIcs(stop.location));
    const description = [stop.category, stop.duration, stop.notes].filter(Boolean).join(' · ');
    if (description) lines.push('DESCRIPTION:' + escapeIcs(description));
    lines.push('END:VEVENT');
    return lines.join('\r\n');
  });
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Elsewhere//Trip Planner//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:' + escapeIcs(trip.name || trip.destination || 'Elsewhere trip'), ...events, 'END:VCALENDAR'].join('\r\n');
}

function Plan() {
  const [trip, setTrip] = useState<Draft>(EMPTY);
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<'itinerary' | 'bookings' | 'checklist' | 'budget' | 'packing'>('itinerary');
  const [showStop, setShowStop] = useState(false);
  const [showBooking, setShowBooking] = useState(false);
  const [activeDate, setActiveDate] = useState('');
  const [stop, setStop] = useState({ title: '', date: '', time: '', location: '', category: 'Activity', notes: '', duration: '1 hour' });
  const [booking, setBooking] = useState({ type: 'Flight', provider: '', reference: '', date: '', status: 'Added manually' });
  const [taskText, setTaskText] = useState('');
  const [expenseDraft, setExpenseDraft] = useState({ label: '', category: 'Food', amount: '', paidBy: '' });
  const [packingDraft, setPackingDraft] = useState({ label: '', category: 'Clothing' });
  const [saved, setSaved] = useState(false);
  const [exportMessage, setExportMessage] = useState('');
  const [draggedStop, setDraggedStop] = useState<string | null>(null);

  useEffect(() => {
    let raw: string | null = null;
    try {
      raw = localStorage.getItem(KEY) ?? localStorage.getItem('elsewhere-trip-draft-v1');
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<Draft> & { tasks?: Array<Task | string> };
        setTrip({
          ...EMPTY, ...parsed,
          stops: Array.isArray(parsed.stops) ? parsed.stops : [],
          bookings: Array.isArray(parsed.bookings) ? parsed.bookings : [],
          tasks: Array.isArray(parsed.tasks) ? parsed.tasks.map((t) => typeof t === 'string' ? { id: crypto.randomUUID(), label: t, done: false } : t) : EMPTY.tasks,
          packingItems: Array.isArray(parsed.packingItems) ? parsed.packingItems : [],
        });
      }
    } catch {
      // Preserve a damaged draft before the autosave effect writes the empty workspace.
      if (raw) {
        try {
          localStorage.setItem('elsewhere-trip-draft-recovery', raw);
          setExportMessage('A damaged local draft was preserved for recovery. Your previous data was not discarded; export or inspect the recovery copy before continuing.');
        } catch {
          setExportMessage('A damaged local draft could not be opened or copied. Avoid clearing this browser storage if you need to attempt recovery.');
        }
      } else {
        setExportMessage('Browser storage is unavailable. Your trip can be edited for this session, but changes may not persist after leaving this page.');
      }
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(KEY, JSON.stringify(trip)); setSaved(true); } catch { setSaved(false); }
  }, [trip, ready]);

  // Activity search can add a stop from another component in this tab. Refresh the workspace immediately.
  useEffect(() => {
    const refreshFromActivitySearch = () => {
      try {
        const raw = localStorage.getItem(KEY) ?? localStorage.getItem('elsewhere-trip-draft-v1');
        if (!raw) return;
        const parsed = JSON.parse(raw) as Partial<Draft> & { tasks?: Array<Task | string> };
        setTrip((current) => ({
          ...current, ...parsed,
          stops: Array.isArray(parsed.stops) ? parsed.stops as Stop[] : current.stops,
          bookings: Array.isArray(parsed.bookings) ? parsed.bookings as Booking[] : current.bookings,
          tasks: Array.isArray(parsed.tasks) ? parsed.tasks.map((task) => typeof task === 'string' ? { id: crypto.randomUUID(), label: task, done: false } : task) : current.tasks,
          packingItems: Array.isArray(parsed.packingItems) ? parsed.packingItems as PackingItem[] : current.packingItems,
        }));
      } catch { /* Keep the current workspace intact if an activity draft is damaged. */ }
    };
    const refreshFromOtherTab = (event: StorageEvent) => {
      if (event.key !== KEY || !event.newValue) return;
      refreshFromActivitySearch();
    };
    window.addEventListener('trip-draft-updated', refreshFromActivitySearch);
    window.addEventListener('storage', refreshFromOtherTab);
    return () => {
      window.removeEventListener('trip-draft-updated', refreshFromActivitySearch);
      window.removeEventListener('storage', refreshFromOtherTab);
    };
  }, []);

  const dates = useMemo(() => {
    const all = trip.stops.map((s) => s.date).filter(Boolean);
    if (trip.start && trip.end) {
      const cursor = new Date(trip.start + 'T12:00:00');
      const last = new Date(trip.end + 'T12:00:00');
      for (let guard = 0; cursor <= last && guard < 45; guard++, cursor.setDate(cursor.getDate() + 1)) all.push(localDateKey(cursor));
    }
    return [...new Set(all)].sort();
  }, [trip.start, trip.end, trip.stops]);
  const selectedDate = activeDate && dates.includes(activeDate) ? activeDate : dates[0] ?? '';
  const visibleStops = trip.stops.filter((s) => !selectedDate || s.date === selectedDate);
  const completed = trip.tasks.filter((t) => t.done).length;
  const progress = trip.tasks.length ? Math.round(completed / trip.tasks.length * 100) : 0;
  const packedCount = trip.packingItems.filter((item) => item.packed).length;
  const packingProgress = trip.packingItems.length ? Math.round(packedCount / trip.packingItems.length * 100) : 0;
  const packingCategories = ['Documents', 'Clothing', 'Toiletries', 'Electronics', 'Health & essentials', 'Accessories', 'Other'];
  const budgetSummary = summarizeTripBudget(trip.expenses, trip.budget, trip.travellers);
  const expenseTotal = budgetSummary.total;
  const perPerson = budgetSummary.perPerson;
  const remainingBudget = budgetSummary.remaining;
  const currencyFormat = (value: number) => new Intl.NumberFormat(undefined, { style: 'currency', currency: /^[A-Z]{3}$/.test(trip.currency) ? trip.currency : 'EUR', maximumFractionDigits: 2 }).format(value);
  const mapQuery = encodeURIComponent([visibleStops[0]?.location, trip.destination].filter(Boolean).join(', ') || trip.destination || 'World');
  const setField = (field: 'name' | 'destination' | 'start' | 'end' | 'budget' | 'notes', value: string) => setTrip((t) => ({ ...t, [field]: value }));

  function addStop(event: FormEvent) {
    event.preventDefault();
    if (!stop.title.trim()) return;
    setTrip((t) => ({ ...t, stops: [...t.stops, { ...stop, id: crypto.randomUUID(), title: stop.title.trim() }] }));
    if (stop.date) setActiveDate(stop.date);
    setStop({ title: '', date: selectedDate, time: '', location: '', category: 'Activity', notes: '', duration: '1 hour' });
    setShowStop(false);
  }
  function addBooking(event: FormEvent) {
    event.preventDefault();
    if (!booking.provider.trim() && !booking.reference.trim()) return;
    setTrip((t) => ({ ...t, bookings: [...t.bookings, { ...booking, id: crypto.randomUUID() }] }));
    setBooking({ type: 'Flight', provider: '', reference: '', date: '', status: 'Added manually' });
    setShowBooking(false);
  }
  function reorderStops(fromId: string, toId: string) {
    if (fromId === toId) return;
    setTrip((current) => {
      const day = current.stops.filter((item) => item.date === selectedDate);
      const from = day.findIndex((item) => item.id === fromId);
      const to = day.findIndex((item) => item.id === toId);
      if (from < 0 || to < 0) return current;
      const reordered = [...day];
      const [moved] = reordered.splice(from, 1);
      if (!moved) return current;
      reordered.splice(to, 0, moved);
      let index = 0;
      const stops = current.stops.map((item) => item.date === selectedDate ? reordered[index++]! : item);
      return { ...current, stops };
    });
  }
  const routeStops = visibleStops.map((item) => item.location.trim()).filter(Boolean);
  const dayRouteUrl = routeStops.length > 1
    ? 'https://www.google.com/maps/dir/?api=1&origin=' + encodeURIComponent(routeStops[0] ?? '') + '&destination=' + encodeURIComponent(routeStops[routeStops.length - 1] ?? '') + (routeStops.length > 2 ? '&waypoints=' + encodeURIComponent(routeStops.slice(1, -1).join('|')) : '') + '&travelmode=transit'
    : '';
  function moveStop(id: string, direction: -1 | 1) {
    setTrip((t) => {
      const items = [...t.stops];
      const ordered = items.filter((s) => s.date === selectedDate).sort((a, b) => (a.time || '99:99').localeCompare(b.time || '99:99'));
      const index = ordered.findIndex((s) => s.id === id);
      const target = index + direction;
      if (index < 0 || target < 0 || target >= ordered.length) return t;
      const a = ordered[index]; const b = ordered[target];
      if (!a || !b) return t;
      const originalA = items.findIndex((s) => s.id === a.id); const originalB = items.findIndex((s) => s.id === b.id);
      const first = items[originalA]; const second = items[originalB];
      if (!first || !second) return t;
      items[originalA] = { ...first, time: second.time };
      items[originalB] = { ...second, time: first.time };
      return { ...t, stops: items };
    });
  }
  function addTask(event: FormEvent) {
    event.preventDefault();
    if (!taskText.trim()) return;
    setTrip((t) => ({ ...t, tasks: [...t.tasks, { id: crypto.randomUUID(), label: taskText.trim(), done: false }] }));
    setTaskText('');
  }
  const updateTask = (id: string) => setTrip((t) => ({ ...t, tasks: t.tasks.map((task) => task.id === id ? { ...task, done: !task.done } : task) }));
  function addPackingItem(event: FormEvent) {
    event.preventDefault();
    const label = packingDraft.label.trim();
    if (!label) return;
    setTrip((current) => ({ ...current, packingItems: [...current.packingItems, { id: crypto.randomUUID(), label, category: packingDraft.category, packed: false }] }));
    setPackingDraft((current) => ({ ...current, label: '' }));
  }
  function togglePacked(id: string) {
    setTrip((current) => ({ ...current, packingItems: current.packingItems.map((item) => item.id === id ? { ...item, packed: !item.packed } : item) }));
  }
  function addExpense(event: FormEvent) {
    event.preventDefault();
    const amount = Number(expenseDraft.amount);
    if (!expenseDraft.label.trim() || !Number.isFinite(amount) || amount <= 0) return;
    setTrip((t) => ({ ...t, expenses: [...t.expenses, { id: crypto.randomUUID(), label: expenseDraft.label.trim(), category: expenseDraft.category, amount, paidBy: expenseDraft.paidBy.trim() }] }));
    setExpenseDraft({ label: '', category: 'Food', amount: '', paidBy: '' });
  }

  function exportBackup() {
    const payload = { format: 'elsewhere-trip-backup', version: 1, exportedAt: new Date().toISOString(), trip };
    const filename = (trip.name || trip.destination || 'elsewhere-trip').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'elsewhere-trip';
    downloadText(filename + '.json', JSON.stringify(payload, null, 2), 'application/json');
    setExportMessage('Trip backup downloaded. Keep it somewhere safe.');
  }


  async function importBackup(file?: File) {
    if (!file) return;
    setExportMessage('');
    try {
      if (file.size > 2_000_000) throw new Error('Choose a backup smaller than 2 MB.');
      const restored = parseTripBackup(await file.text());
      setTrip(restored);
      setActiveDate('');
      setTab('itinerary');
      setExportMessage('Trip restored. Your current draft has been replaced with the imported backup.');
    } catch (error) {
      setExportMessage(error instanceof Error ? error.message : 'The trip backup could not be imported.');
    }
  }

  function exportCalendar() {
    if (!trip.stops.some((item) => item.date)) {
      setExportMessage('Add dates to itinerary stops before exporting a calendar.');
      return;
    }
    const filename = (trip.name || trip.destination || 'elsewhere-trip').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'elsewhere-trip';
    downloadText(filename + '.ics', createTripCalendar(trip), 'text/calendar;charset=utf-8');
    setExportMessage('Calendar file downloaded. Import it into your calendar app.');
  }

  return <main className="page-container trip-workspace">
    <div className="trip-back-row"><Link to="/" className="trip-back"><ArrowLeft size={15}/> Back to Elsewhere</Link><Link to="/trips" className="trip-back"><Users size={15}/> Shared trips</Link><button type="button" className="trip-back" onClick={exportCalendar}><CalendarDays size={15}/> Calendar</button><button type="button" className="trip-back" onClick={exportBackup}><Download size={15}/> Backup</button><label className="trip-back" style={{ cursor: 'pointer' }}><Upload size={15}/> Restore<input type="file" accept="application/json,.json" hidden onChange={(event) => { void importBackup(event.currentTarget.files?.[0]); event.currentTarget.value = ''; }}/></label><span className="trip-save-state"><span className={saved ? 'trip-save-dot' : 'trip-save-dot pending'}/>{saved ? 'Saved on this device' : 'Saving…'}</span></div>
    {exportMessage && <p className="trip-storage-note" role="status">{exportMessage}</p>}
    <section className="trip-cover">
      <div className="trip-cover-image" role="img" aria-label="Travel landscape" style={{ backgroundImage: `linear-gradient(120deg,rgba(19,35,33,.28),rgba(19,35,33,.1)),url("${travelImage('amalfi')}")` }}/>
      <div className="trip-cover-shade"/>
      <div className="trip-cover-content">
        <span className="trip-overline"><Compass size={14}/> YOUR TRAVEL JOURNAL</span>
        <label className="trip-title-edit"><span className="sr-only">Trip name</span><input value={trip.name} onChange={(e) => setField('name', e.target.value)} placeholder="Give this journey a name"/></label>
        <label className="trip-destination-edit"><MapPin size={16}/><input value={trip.destination} onChange={(e) => setField('destination', e.target.value)} placeholder="Where are you going?"/></label>
        <div className="trip-cover-meta">
          <label><CalendarDays size={15}/><input aria-label="Start date" type="date" value={trip.start} onChange={(e) => setField('start', e.target.value)}/></label>
          <span className="trip-date-divider">—</span>
          <label><CalendarDays size={15}/><input aria-label="End date" type="date" min={trip.start || undefined} value={trip.end} onChange={(e) => setField('end', e.target.value)}/></label>
          <span className="trip-meta-separator"/>
          <label><Wallet size={15}/><input aria-label="Trip budget" value={trip.budget} onChange={(e) => setField('budget', e.target.value)} placeholder="Set a budget"/></label>
        </div>
      </div>
      <div className="trip-cover-actions"><span className="trip-draft-label">PERSONAL TRIP DRAFT</span><button type="button" onClick={() => { if (navigator.share) void navigator.share({ title: trip.name || 'My trip', text: [trip.destination, trip.start, trip.end].filter(Boolean).join(' · ') }).catch(() => undefined); else void navigator.clipboard?.writeText(window.location.href); }} aria-label="Share trip"><Share2 size={17}/></button></div>
    </section>

    <section className="trip-overview-strip">
      <div className="trip-overview-stat"><span className="trip-stat-icon"><MapPin size={17}/></span><div><small>DESTINATION</small><strong>{trip.destination || 'Not set yet'}</strong></div></div>
      <div className="trip-overview-stat"><span className="trip-stat-icon"><CalendarDays size={17}/></span><div><small>TRAVEL DATES</small><strong>{trip.start ? new Date(trip.start + 'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short'}) : 'Dates flexible'}{trip.end ? ' – ' + new Date(trip.end + 'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short'}) : ''}</strong></div></div>
      <div className="trip-overview-stat"><span className="trip-stat-icon"><Ticket size={17}/></span><div><small>ITINERARY</small><strong>{trip.stops.length} {trip.stops.length === 1 ? 'stop' : 'stops'}</strong></div></div>
      <div className="trip-overview-stat"><span className="trip-stat-icon"><CheckCircle2 size={17}/></span><div><small>PREPARATION</small><strong>{progress}% complete</strong></div></div>
    </section>

    <div className="trip-main-grid">
      <section className="trip-main-column">
        <div className="trip-section-heading">
          <div><span className="trip-section-kicker">MAKE IT YOURS</span><h1>Your journey, thoughtfully planned.</h1><p>Shape each day, keep the details close and leave room for discovery.</p></div>
          <button className="trip-primary-button" onClick={() => { setStop({ title: '', date: selectedDate, time: '', location: '', category: 'Activity', notes: '', duration: '1 hour' }); setShowStop(true); }}><Plus size={17}/> Add to itinerary</button>
        </div>
        <div className="trip-tabs" role="tablist" aria-label="Trip workspace">
          <button role="tab" aria-selected={tab === 'itinerary'} className={tab === 'itinerary' ? 'active' : ''} onClick={() => setTab('itinerary')}>Itinerary <span>{trip.stops.length}</span></button>
          <button role="tab" aria-selected={tab === 'bookings'} className={tab === 'bookings' ? 'active' : ''} onClick={() => setTab('bookings')}>Bookings <span>{trip.bookings.length}</span></button>
          <button role="tab" aria-selected={tab === 'checklist'} className={tab === 'checklist' ? 'active' : ''} onClick={() => setTab('checklist')}>Checklist <span>{completed}/{trip.tasks.length}</span></button>
          <button role="tab" aria-selected={tab === 'budget'} className={tab === 'budget' ? 'active' : ''} onClick={() => setTab('budget')}>Budget <span>{trip.expenses.length}</span></button>
          <button role="tab" aria-selected={tab === 'packing'} className={tab === 'packing' ? 'active' : ''} onClick={() => setTab('packing')}>Packing <span>{packedCount}/{trip.packingItems.length}</span></button>
        </div>

        {tab === 'itinerary' && <div className="trip-itinerary-panel">
          {dates.length > 0 && <div className="trip-day-selector">{dates.map((date, i) => <button key={date} className={selectedDate === date ? 'selected' : ''} onClick={() => setActiveDate(date)}><small>DAY {i + 1}</small><strong>{new Date(date + 'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short'})}</strong></button>)}</div>}
          <div className="trip-day-heading"><div><span className="trip-section-kicker">YOUR PLAN</span><h2>{selectedDate ? fmt(selectedDate) : 'Start with your first stop'}</h2></div><span className="trip-drag-hint">Drag stops to reorder</span><button className="trip-quiet-button" onClick={() => { setStop({ title: '', date: selectedDate, time: '', location: '', category: 'Activity', notes: '', duration: '1 hour' }); setShowStop(true); }}><Plus size={15}/> Add stop</button></div>
          {showStop && <form className="trip-form-card" onSubmit={addStop}>
            <div className="trip-form-head"><strong>Add to your day</strong><button type="button" onClick={() => setShowStop(false)} aria-label="Close"><X size={17}/></button></div>
            <label>What are you planning?<input autoFocus required value={stop.title} onChange={(e) => setStop({ ...stop, title: e.target.value })} placeholder="e.g. Explore the old town"/></label>
            <div className="trip-form-grid"><label>Category<select value={stop.category} onChange={(e) => setStop({ ...stop, category: e.target.value })}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select></label><label>Date<input type="date" value={stop.date} onChange={(e) => setStop({ ...stop, date: e.target.value })}/></label><label>Time<input type="time" value={stop.time} onChange={(e) => setStop({ ...stop, time: e.target.value })}/></label><label>Duration<select value={stop.duration} onChange={(e) => setStop({ ...stop, duration: e.target.value })}>{['30 minutes','1 hour','2 hours','Half day','Full day','Overnight'].map((v) => <option key={v}>{v}</option>)}</select></label></div>
            <label>Location<input value={stop.location} onChange={(e) => setStop({ ...stop, location: e.target.value })} placeholder="Venue, address or neighbourhood"/></label>
            <label>Notes<textarea rows={2} value={stop.notes} onChange={(e) => setStop({ ...stop, notes: e.target.value })} placeholder="Anything to remember…"/></label>
            <div className="trip-form-actions"><button type="button" className="trip-quiet-button" onClick={() => setShowStop(false)}>Cancel</button><button className="trip-primary-button">Save to itinerary <ArrowRight size={15}/></button></div>
          </form>}
          {visibleStops.length ? <div className="trip-timeline">{visibleStops.map((item, index) => { const Icon = ICONS[item.category as keyof typeof ICONS] ?? MapPin; return <article className={draggedStop === item.id ? 'trip-stop-card is-dragging' : 'trip-stop-card'} key={item.id} draggable onDragStart={(event) => { setDraggedStop(item.id); event.dataTransfer.effectAllowed = 'move'; event.dataTransfer.setData('text/plain', item.id); }} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); const source = event.dataTransfer.getData('text/plain') || draggedStop; if (source) reorderStops(source, item.id); setDraggedStop(null); }} onDragEnd={() => setDraggedStop(null)}>
            <div className="trip-stop-time">{item.time || '—'}<span>{item.duration}</span></div><div className="trip-timeline-line"><span className="trip-timeline-dot"/></div>
            <div className="trip-stop-body"><div className="trip-stop-top"><span className="trip-stop-category"><Icon size={13}/>{item.category}</span><div className="trip-stop-actions"><button aria-label="Move stop up" onClick={() => moveStop(item.id, -1)}><ArrowUpRight size={15}/></button><button aria-label="Move stop down" onClick={() => moveStop(item.id, 1)}><ArrowDown size={15}/></button><button aria-label="Delete stop" onClick={() => setTrip((t) => ({ ...t, stops: t.stops.filter((s) => s.id !== item.id) }))}><Trash2 size={15}/></button></div></div><h3>{item.title}</h3>{item.location && <p className="trip-stop-location"><MapPin size={14}/>{item.location}</p>}{item.notes && <p className="trip-stop-notes">{item.notes}</p>}</div>
          </article>; })}</div> : <div className="trip-empty-state"><span><Compass size={24}/></span><h3>Your day is yours to discover.</h3><p>Add a place, experience or reservation and it will appear here in your itinerary.</p><button className="trip-quiet-button" onClick={() => setShowStop(true)}><Plus size={15}/> Add your first stop</button></div>}
        </div>}

        {tab === 'bookings' && <div className="trip-content-panel"><div className="trip-day-heading"><div><span className="trip-section-kicker">ALL IN ONE PLACE</span><h2>Travel arrangements</h2><p>Keep references together. Entries are manually added, not supplier confirmations.</p><div className="trip-booking-discovery"><Link to="/flights">Search live flight offers <ArrowUpRight size={14}/></Link><Link to="/stays">Explore accommodation <ArrowUpRight size={14}/></Link><Link to="/activities">Find experiences <ArrowUpRight size={14}/></Link></div></div><button className="trip-primary-button" onClick={() => setShowBooking(true)}><Plus size={16}/> Add booking</button></div>
          {showBooking && <form className="trip-form-card" onSubmit={addBooking}><div className="trip-form-head"><strong>Add a booking reference</strong><button type="button" onClick={() => setShowBooking(false)}><X size={17}/></button></div><div className="trip-form-grid"><label>Type<select value={booking.type} onChange={(e) => setBooking({ ...booking, type: e.target.value })}>{['Flight','Hotel','Train','Bus','Activity','Restaurant','Other'].map((v) => <option key={v}>{v}</option>)}</select></label><label>Date<input type="date" value={booking.date} onChange={(e) => setBooking({ ...booking, date: e.target.value })}/></label><label>Provider<input value={booking.provider} onChange={(e) => setBooking({ ...booking, provider: e.target.value })} placeholder="Airline or hotel"/></label><label>Reference<input value={booking.reference} onChange={(e) => setBooking({ ...booking, reference: e.target.value })} placeholder="Confirmation code"/></label></div><div className="trip-form-actions"><button type="button" className="trip-quiet-button" onClick={() => setShowBooking(false)}>Cancel</button><button className="trip-primary-button">Save reference</button></div></form>}
          {trip.bookings.length ? <div className="trip-booking-list">{trip.bookings.map((b) => <div className="trip-booking-card" key={b.id}><span className="trip-booking-icon"><FileText size={18}/></span><div><strong>{b.provider || b.type}</strong><p>{b.type} · {b.date || 'Date not set'}{b.reference ? ' · ' + b.reference : ''}</p><small>Manually recorded · not independently verified</small></div><button aria-label="Remove booking" onClick={() => setTrip((t) => ({ ...t, bookings: t.bookings.filter((x) => x.id !== b.id) }))}><Trash2 size={16}/></button></div>)}</div> : <div className="trip-empty-state"><span><FileText size={24}/></span><h3>Your travel details, together.</h3><p>Add a flight, stay or reservation reference to keep it close at hand.</p></div>}
        </div>}

        {tab === 'budget' && <div className="trip-content-panel"><div className="trip-day-heading"><div><span className="trip-section-kicker">SPEND WITH CLARITY</span><h2>Trip budget</h2><p>Track expenses you enter yourself. These are personal records, not live price estimates.</p></div></div>
          <div className="trip-form-grid"><label>Budget limit<input type="number" min="0" step="0.01" value={trip.budget} onChange={(e) => setField('budget', e.target.value)} placeholder="Optional total budget"/></label><label>Currency<select value={trip.currency} onChange={(e) => setTrip((t) => ({ ...t, currency: e.target.value }))}>{['EUR','USD','GBP','CHF','JPY','AUD','CAD','BRL','INR','THB'].map((code) => <option key={code} value={code}>{code}</option>)}</select></label><label>Travellers<input type="number" min="1" max="50" step="1" value={trip.travellers} onChange={(e) => setTrip((t) => ({ ...t, travellers: e.target.value }))}/></label></div>
          <div className="trip-overview-strip"><div className="trip-overview-stat"><span className="trip-stat-icon"><Wallet size={17}/></span><div><small>RECORDED SPEND</small><strong>{currencyFormat(expenseTotal)}</strong></div></div><div className="trip-overview-stat"><span className="trip-stat-icon"><Users size={17}/></span><div><small>PER PERSON</small><strong>{currencyFormat(perPerson)}</strong></div></div><div className="trip-overview-stat"><span className="trip-stat-icon"><Circle size={17}/></span><div><small>{remainingBudget === null ? 'BUDGET STATUS' : remainingBudget >= 0 ? 'REMAINING' : 'OVER BUDGET'}</small><strong>{remainingBudget === null ? 'No limit set' : currencyFormat(Math.abs(remainingBudget))}</strong></div></div></div>
          {budgetSummary.limit !== null && <div className="trip-progress-track"><span style={{ width: budgetSummary.progress + '%' }}/></div>}
          <form className="trip-form-card" onSubmit={addExpense}><div className="trip-form-head"><strong>Record an expense</strong></div><div className="trip-form-grid"><label>Description<input required maxLength={120} value={expenseDraft.label} onChange={(e) => setExpenseDraft({ ...expenseDraft, label: e.target.value })} placeholder="Train tickets"/></label><label>Category<select value={expenseDraft.category} onChange={(e) => setExpenseDraft({ ...expenseDraft, category: e.target.value })}>{['Transport','Accommodation','Food','Activities','Nightlife','Shopping','Other'].map((category) => <option key={category}>{category}</option>)}</select></label><label>Amount ({trip.currency})<input required type="number" min="0.01" step="0.01" value={expenseDraft.amount} onChange={(e) => setExpenseDraft({ ...expenseDraft, amount: e.target.value })} placeholder="0.00"/></label><label>Paid by<input maxLength={80} value={expenseDraft.paidBy} onChange={(e) => setExpenseDraft({ ...expenseDraft, paidBy: e.target.value })} placeholder="Optional name"/></label></div><div className="trip-form-actions"><button className="trip-primary-button"><Plus size={15}/> Add expense</button></div></form>
          {trip.expenses.length ? <div className="trip-booking-list">{trip.expenses.map((expense) => <div className="trip-booking-card" key={expense.id}><span className="trip-booking-icon"><Wallet size={18}/></span><div><strong>{expense.label}</strong><p>{expense.category}{expense.paidBy ? ' · Paid by ' + expense.paidBy : ''}</p></div><strong>{currencyFormat(expense.amount)}</strong><button type="button" aria-label={'Remove ' + expense.label} onClick={() => setTrip((t) => ({ ...t, expenses: t.expenses.filter((item) => item.id !== expense.id) }))}><Trash2 size={16}/></button></div>)}</div> : <div className="trip-empty-state"><span><Wallet size={24}/></span><h3>No expenses recorded</h3><p>Add what you spend to see your trip total and per-person share.</p></div>}
        </div>}

        {tab === 'packing' && <div className="trip-content-panel"><div className="trip-day-heading"><div><span className="trip-section-kicker">PACK LIGHT, TRAVEL WELL</span><h2>Your packing list</h2><p>Build your own list, group essentials and tick items off as you pack.</p></div><strong className="trip-check-progress">{packedCount} of {trip.packingItems.length} packed</strong></div>
          <div className="trip-packing-summary"><div><strong>{packingProgress}%</strong><span>packed</span></div><div className="trip-packing-progress"><span style={{ width: packingProgress + '%' }}/></div><small>{trip.packingItems.length - packedCount} items left</small></div>
          <form className="trip-form-card" onSubmit={addPackingItem}><div className="trip-form-head"><strong>Add an item</strong></div><div className="trip-form-grid"><label>What do you need?<input required maxLength={120} value={packingDraft.label} onChange={(event) => setPackingDraft({ ...packingDraft, label: event.target.value })} placeholder="e.g. Walking shoes"/></label><label>Category<select value={packingDraft.category} onChange={(event) => setPackingDraft({ ...packingDraft, category: event.target.value })}>{packingCategories.map((category) => <option key={category}>{category}</option>)}</select></label></div><div className="trip-form-actions"><button className="trip-primary-button"><Plus size={15}/> Add to list</button></div></form>
          {trip.packingItems.length ? <div className="trip-packing-groups">{packingCategories.filter((category) => trip.packingItems.some((item) => item.category === category)).map((category) => { const items = trip.packingItems.filter((item) => item.category === category); const done = items.filter((item) => item.packed).length; return <section className="trip-packing-group" key={category}><div className="trip-packing-group-heading"><h3>{category}</h3><span>{done}/{items.length}</span></div><div className="trip-checklist">{items.map((item) => <label key={item.id} className={item.packed ? 'done' : ''}><input type="checkbox" checked={item.packed} onChange={() => togglePacked(item.id)}/><span className="trip-custom-check"><Check size={13}/></span><span>{item.label}</span><button type="button" aria-label={'Remove ' + item.label} onClick={(event) => { event.preventDefault(); setTrip((current) => ({ ...current, packingItems: current.packingItems.filter((entry) => entry.id !== item.id) })); }}><X size={15}/></button></label>)}</div></section>; })}</div> : <div className="trip-empty-state"><span><Compass size={24}/></span><h3>Your bag, your checklist.</h3><p>Add the things you want to bring. Organise them by category and tick each one off as it goes into your bag.</p></div>}
        </div>}

        {tab === 'checklist' && <div className="trip-content-panel"><div className="trip-day-heading"><div><span className="trip-section-kicker">FEEL READY TO GO</span><h2>Before you go</h2><p>A few essentials to make the journey smoother.</p></div><strong className="trip-check-progress">{completed} of {trip.tasks.length} done</strong></div><div className="trip-progress-track"><span style={{ width: progress + '%' }}/></div><div className="trip-checklist">{trip.tasks.map((task) => <label key={task.id} className={task.done ? 'done' : ''}><input type="checkbox" checked={task.done} onChange={() => updateTask(task.id)}/><span className="trip-custom-check"><Check size={13}/></span><span>{task.label}</span><button type="button" aria-label="Remove task" onClick={(e) => { e.preventDefault(); setTrip((t) => ({ ...t, tasks: t.tasks.filter((x) => x.id !== task.id) })); }}><X size={15}/></button></label>)}</div><form className="trip-add-task" onSubmit={addTask}><input value={taskText} onChange={(e) => setTaskText(e.target.value)} placeholder="Add your own reminder…"/><button aria-label="Add task"><Plus size={17}/></button></form></div>}
      </section>

      <aside className="trip-sidebar">
        <section className="trip-map-card"><div className="trip-sidebar-heading"><div><span className="trip-section-kicker">GET YOUR BEARINGS</span><h2>{selectedDate ? 'Your day on the map' : 'Explore the map'}</h2></div><MapPin size={18}/></div><iframe title="Map of trip destination" src={'https://www.google.com/maps?q=' + mapQuery + '&output=embed'} loading="lazy" referrerPolicy="no-referrer-when-downgrade"/><a href={dayRouteUrl || 'https://www.google.com/maps/search/?api=1&query=' + mapQuery} target="_blank" rel="noreferrer">{dayRouteUrl ? 'Get directions between today’s stops' : 'Open full map'} <ArrowUpRight size={14}/></a><p>{routeStops.length > 1 ? routeStops.length + ' located stops · route opens in Google Maps. Journey times and traffic are calculated by Google Maps.' : 'Map search based on your destination and first planned stop. Add at least two located stops to create a route.'}</p></section>
        <section className="trip-side-card"><div className="trip-sidebar-heading"><div><span className="trip-section-kicker">KEEP IT IN VIEW</span><h2>Trip at a glance</h2></div><MoreHorizontal size={18}/></div><div className="trip-side-metric"><span>Planned stops</span><strong>{trip.stops.length}</strong></div><div className="trip-side-metric"><span>Saved references</span><strong>{trip.bookings.length}</strong></div><div className="trip-side-metric"><span>Preparation</span><strong>{progress}%</strong></div><div className="trip-progress-track"><span style={{ width: progress + '%' }}/></div><Link to="/account" className="trip-side-link">Open traveller dashboard <ArrowUpRight size={14}/></Link></section>
        <section className="trip-side-note"><Sparkles size={18}/><div><strong>Leave room for the unexpected.</strong><p>The best moments don't always make it onto the itinerary.</p></div></section>
      </aside>
    </div>
    <p className="trip-storage-note"><Circle size={8}/> Your personal planner, budget and checklist are saved on this device. They are not confirmed bookings or shared cloud trip records.</p>
  </main>;
}
