import { createFileRoute, Link } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { ArrowUpRight, Bus, CalendarDays, Check, ClipboardList, Plane, Scale, Wallet, X } from 'lucide-react';
import { pageMeta } from '@/lib/page-meta';

export const Route = createFileRoute('/plan')({ head: () => pageMeta('Plan a trip', 'Build a simple trip plan, organise your checklist and find the Elsewhere tools for every stage of your journey.'), component: Plan });

const TOOLS = [
  { to: '/flights', icon: Plane, title: 'Flights', text: 'Search flight options and follow your flight journey.' },
  { to: '/compare', icon: Scale, title: 'Compare prices', text: 'Compare available travel prices before you book.' },
  { to: '/transport', icon: Bus, title: 'Getting around', text: 'Airport transfers, public transport, taxis, trains and ferries.' },
  { to: '/destinations', icon: CalendarDays, title: 'Destination guides', text: 'Explore city guides, recommendations and suggested itineraries.' },
] as const;
const DEFAULT_TASKS = ['Choose destination and dates', 'Check passport and entry requirements', 'Compare and book transport', 'Save accommodation options', 'Plan activities and restaurants', 'Arrange airport transfer', 'Check travel insurance and connectivity'];

type Task = { label: string; done: boolean };
type Draft = { name: string; destination: string; start: string; end: string; budget: string; notes: string; tasks: Task[] };
const EMPTY: Draft = { name: '', destination: '', start: '', end: '', budget: '', notes: '', tasks: DEFAULT_TASKS.map((label) => ({ label, done: false })) };

function Plan() {
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [loaded, setLoaded] = useState(false);
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem('elsewhere-trip-draft-v1');
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<Draft>;
        setDraft({ ...EMPTY, ...parsed, tasks: Array.isArray(parsed.tasks) ? parsed.tasks.map((task) => typeof task === 'string' ? ({ label: task, done: false }) : task) : EMPTY.tasks });
      }
    } catch { /* A corrupt local draft should never block trip planning. */ }
    setLoaded(true);
  }, []);
  const update = (key: keyof Omit<Draft, 'tasks'>, value: string) => { setDraft((current) => ({ ...current, [key]: value })); setSaved(false); };
  const toggle = (label: string) => { setDraft((current) => ({ ...current, tasks: current.tasks.map((task) => task.label === label ? { ...task, done: !task.done } : task) })); setSaved(false); };
  const addTask = () => { const task = window.prompt('Add a trip task'); if (task?.trim()) { setDraft((current) => ({ ...current, tasks: [...current.tasks, { label: task.trim().slice(0, 100), done: false }] })); setSaved(false); } };
  const save = () => { try { localStorage.setItem('elsewhere-trip-draft-v1', JSON.stringify(draft)); setSaved(true); } catch { setSaved(false); } };
  const clear = () => { if (window.confirm('Clear this trip draft from this device?')) { localStorage.removeItem('elsewhere-trip-draft-v1'); setDraft(EMPTY); setSaved(false); } };
  const completed = draft.tasks.filter((task) => task.done).length;
  return <main className="page-container plan-page">
    <section className="collection-intro"><div className="eyebrow">Your trip workspace</div><h1>Plan the trip. Keep everything together.</h1><p>Create a working trip draft, track the essentials and jump straight into the right Elsewhere tools. Save your draft on this device; it is not sent to a server.</p></section>
    <section className="trip-draft-panel" aria-labelledby="trip-draft-title">
      <div className="trip-draft-heading"><div><div className="eyebrow"><ClipboardList size={14}/> Trip draft</div><h2 id="trip-draft-title">{draft.name || 'Your next trip'}</h2></div><span className="trip-progress">{completed} tasks done</span></div>
      <div className="trip-draft-fields">
        <label className="editor-label">Trip name<input value={draft.name} maxLength={100} onChange={(e) => update('name', e.target.value)} placeholder="e.g. Summer in Italy"/></label>
        <label className="editor-label">Destination<input value={draft.destination} maxLength={100} onChange={(e) => update('destination', e.target.value)} placeholder="e.g. Rome and Florence"/></label>
        <label className="editor-label">Start date<input type="date" value={draft.start} onChange={(e) => update('start', e.target.value)}/></label>
        <label className="editor-label">End date<input type="date" min={draft.start || undefined} value={draft.end} onChange={(e) => update('end', e.target.value)}/></label>
        <label className="editor-label">Budget (optional)<input value={draft.budget} maxLength={40} onChange={(e) => update('budget', e.target.value)} placeholder="e.g. €800 per person"/></label>
      </div>
      <label className="editor-label trip-notes">Notes<textarea rows={3} maxLength={2000} value={draft.notes} onChange={(e) => update('notes', e.target.value)} placeholder="Ideas, booking references to add later, things to remember…"/></label>
      <div className="trip-checklist"><div className="section-heading"><div><div className="eyebrow">Before you go</div><h3>Trip checklist</h3></div><button type="button" className="text-link" onClick={addTask}>Add task <ArrowUpRight size={14}/></button></div>
        {draft.tasks.map((task) => <div className={task.done ? "trip-check-item is-done" : "trip-check-item"} key={task.label}><label><input type="checkbox" checked={task.done} onChange={() => toggle(task.label)}/><span>{task.label}</span></label><button type="button" aria-label={`Remove ${task.label}`} onClick={() => { setDraft((current) => ({ ...current, tasks: current.tasks.filter((item) => item.label !== task.label) })); setSaved(false); }}><X size={14}/></button></div>)}
        {draft.tasks.length === 0 && <p className="quiet">All tasks completed. Add another task if you need one.</p>}
        <div className="trip-draft-actions"><button type="button" className="cta-button" onClick={save} disabled={!loaded}><Check size={16}/> Save draft on this device</button><button type="button" className="ghost-button" onClick={clear}>Clear draft</button>{saved && <span role="status" className="trip-saved">Saved on this device</span>}</div>
      </div>
    </section>
    <section className="section"><div className="section-heading"><div><div className="eyebrow">Plan with Elsewhere</div><h2>Tools for every stage</h2></div></div><div className="hub-tiles">{TOOLS.map((t) => <Link key={t.to} to={t.to} className="hub-tile"><t.icon size={26}/><h2>{t.title}</h2><p>{t.text}</p><span className="text-link">Open <ArrowUpRight size={14}/></span></Link>)}</div></section>
    <section className="section"><div className="section-heading"><div><div className="eyebrow">Keep exploring</div><h2>Save ideas for later</h2><p>Browse destinations and save places you want to include in your trip.</p></div><Link to="/saved" className="text-link">View saved places <ArrowUpRight size={14}/></Link></div></section>
  </main>;
}
