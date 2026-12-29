import { createFileRoute, Link } from '@tanstack/react-router';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Bell, CheckCheck, Plus, Trash2, CalendarDays, ArrowUpRight } from 'lucide-react';
import { pageMeta } from '@/lib/page-meta';
import './notifications.css';

type Notice = { id: string; title: string; detail: string; category: 'reminder' | 'trip' | 'booking'; date: string; read: boolean; createdAt: string };
type Preferences = { reminders: boolean; tripUpdates: boolean; bookingUpdates: boolean };
const KEY = 'elsewhere-notifications-v1';
const PREF_KEY = 'elsewhere-notification-preferences-v1';

export const Route = createFileRoute('/notifications')({
  head: () => pageMeta('Notifications', 'Your travel reminders and trip updates.'),
  component: Notifications,
});

function Notifications() {
  const [items, setItems] = useState<Notice[]>([]);
  const [preferences, setPreferences] = useState<Preferences>({ reminders: true, tripUpdates: true, bookingUpdates: true });
  const [ready, setReady] = useState(false);
  const [filter, setFilter] = useState<'all' | 'unread' | 'reminder' | 'trip' | 'booking'>('all');
  const [showForm, setShowForm] = useState(false);
  const [draft, setDraft] = useState({ title: '', detail: '', date: '' });

  useEffect(() => {
    const preserveRecovery = (key: string, raw: string) => {
      try {
        const recoveryKey = key + '-recovery';
        if (localStorage.getItem(recoveryKey) === null) localStorage.setItem(recoveryKey, raw);
      } catch {
        // Storage may be full or disabled; keep the current session usable.
      }
    };
    const raw = localStorage.getItem(KEY);
    if (raw) {
      try {
        const parsed: unknown = JSON.parse(raw);
        if (!Array.isArray(parsed)) throw new Error('Invalid notification data');
        const valid = parsed.filter((item): item is Notice =>
          !!item && typeof item === 'object' &&
          typeof item.id === 'string' && typeof item.title === 'string' &&
          typeof item.detail === 'string' &&
          ['reminder', 'trip', 'booking'].includes(item.category) &&
          typeof item.date === 'string' && typeof item.read === 'boolean' &&
          typeof item.createdAt === 'string'
        );
        if (valid.length !== parsed.length) preserveRecovery(KEY, raw);
        setItems(valid.slice(0, 100));
      } catch {
        preserveRecovery(KEY, raw);
      }
    }
    const prefs = localStorage.getItem(PREF_KEY);
    if (prefs) {
      try {
        const parsed: unknown = JSON.parse(prefs);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Invalid preferences');
        const value = parsed as Partial<Preferences>;
        setPreferences({
          reminders: typeof value.reminders === 'boolean' ? value.reminders : true,
          tripUpdates: typeof value.tripUpdates === 'boolean' ? value.tripUpdates : true,
          bookingUpdates: typeof value.bookingUpdates === 'boolean' ? value.bookingUpdates : true,
        });
      } catch {
        preserveRecovery(PREF_KEY, prefs);
      }
    }
    setReady(true);
  }, []);
  useEffect(() => { if (ready) { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* Storage may be unavailable. */ } } }, [items, ready]);
  useEffect(() => { if (ready) { try { localStorage.setItem(PREF_KEY, JSON.stringify(preferences)); } catch { /* Preferences remain usable for this session. */ } } }, [preferences, ready]);

  const visible = useMemo(() => items.filter((n) => filter === 'all' || (filter === 'unread' ? !n.read : n.category === filter)).sort((a,b) => b.createdAt.localeCompare(a.createdAt)), [items, filter]);
  const unread = items.filter((n) => !n.read).length;

  function addReminder(event: FormEvent) {
    event.preventDefault();
    if (!draft.title.trim() || !preferences.reminders) return;
    const now = new Date().toISOString();
    setItems((all) => [{ id: crypto.randomUUID(), title: draft.title.trim().slice(0,100), detail: draft.detail.trim().slice(0,300), category: 'reminder' as const, date: draft.date, read: false, createdAt: now }, ...all].slice(0,100));
    setDraft({ title: '', detail: '', date: '' });
    setShowForm(false);
  }

  return <main className="page-container notifications-page">
    <div className="notifications-heading"><div><div className="eyebrow"><Bell size={14}/> YOUR TRAVEL UPDATES</div><h1>Notifications</h1><p>Keep reminders and trip notes together in one place.</p></div><span className="notifications-count">{unread} unread</span></div>
    <div className="notifications-actions"><div className="notifications-filters" aria-label="Filter notifications">{(['all','unread','reminder','trip','booking'] as const).map((f) => <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}>{f === 'all' ? 'All' : f === 'unread' ? 'Unread' : f[0]!.toUpperCase()+f.slice(1)}</button>)}</div><div className="notifications-buttons"><button type="button" className="editor-button secondary" disabled={!unread} onClick={() => setItems((all) => all.map((n) => ({ ...n, read: true })))}><CheckCheck size={15}/> Mark all read</button><button type="button" className="editor-button" onClick={() => setShowForm((v) => !v)}><Plus size={15}/> Add reminder</button></div></div>
    {showForm && <form className="notification-form" onSubmit={addReminder}><label>Reminder<input required maxLength={100} value={draft.title} onChange={(e) => setDraft((d) => ({...d,title:e.target.value}))} placeholder="e.g. Check in for flight"/></label><label>Details<textarea maxLength={300} value={draft.detail} onChange={(e) => setDraft((d) => ({...d,detail:e.target.value}))} placeholder="Optional details"/></label><label>Date<input type="date" value={draft.date} onChange={(e) => setDraft((d) => ({...d,date:e.target.value}))}/></label><button className="editor-button">Save reminder</button></form>}
    <section className="notifications-list" aria-live="polite">
      {!ready ? <p role="status">Loading notifications…</p> : visible.length ? visible.map((n) => <article className={n.read ? 'notification-card is-read' : 'notification-card'} key={n.id}><span className="notification-dot"/><div className="notification-copy"><div className="notification-meta">{n.category} {n.date && <span>· <CalendarDays size={12}/> {n.date}</span>}</div><h2>{n.title}</h2>{n.detail && <p>{n.detail}</p>}</div><div className="notification-row-actions"><button type="button" aria-label={n.read ? 'Mark unread' : 'Mark read'} onClick={() => setItems((all) => all.map((x) => x.id === n.id ? {...x,read:!x.read} : x))}>{n.read ? 'Unread' : 'Mark read'}</button><button type="button" aria-label="Delete notification" onClick={() => setItems((all) => all.filter((x) => x.id !== n.id))}><Trash2 size={15}/></button></div></article>) : <div className="notifications-empty"><Bell size={28}/><h2>{filter === 'all' ? 'All caught up' : 'Nothing here yet'}</h2><p>{filter === 'all' ? 'Add a travel reminder to get started.' : 'Try another filter or add a reminder.'}</p></div>}
    </section>
    <section className="notification-preferences"><div><span className="eyebrow">PREFERENCES</span><h2>What appears here</h2><p>These settings apply to this device. They do not enable push notifications.</p></div>{([{key:'reminders',label:'My reminders'},{key:'tripUpdates',label:'Trip updates'},{key:'bookingUpdates',label:'Booking updates'}] as const).map((p) => <label key={p.key}><input type="checkbox" checked={preferences[p.key]} onChange={(e) => setPreferences((old) => ({...old,[p.key]:e.target.checked}))}/>{p.label}</label>)}</section>
    <p className="notifications-footnote">Notifications and preferences are stored on this device only. Automatic flight, booking and shared-trip alerts are not connected yet. <Link to="/plan">Open your trip workspace <ArrowUpRight size={13}/></Link></p>
  </main>;
}
