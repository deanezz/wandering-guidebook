import { createFileRoute, Link } from '@tanstack/react-router';
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { ArrowLeft, Copy, Link2, MapPin, Plus, RefreshCw, Shield, Users, X } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useSession } from '@/hooks/use-session';
import { pageMeta } from '@/lib/page-meta';
import './collaborative-trips.css';
import { SharedTripTools } from '@/components/shared-trip-tools';

type Trip = { id: string; name: string; destination: string; start_date: string | null; end_date: string | null; notes: string; owner_id: string; currency: string; version: number; updated_at: string };
type TripItem = { id: string; trip_id: string; kind: string; title: string; day: string | null; start_time: string | null; location: string; notes: string; done: boolean; position: number; version: number };
type Member = { trip_id: string; user_id: string; role: string; display_name: string };
type Role = 'editor' | 'viewer';

export const Route = createFileRoute('/trips')({
  validateSearch: (search): { invite?: string } => typeof search['invite'] === 'string' ? { invite: search['invite'] } : {},
  head: () => pageMeta('Shared trips', 'Plan together with shared itineraries, members and invitations.'),
  component: CollaborativeTrips,
});

function CollaborativeTrips() {
  const { user, ready: authReady } = useSession();
  const { invite } = Route.useSearch();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [items, setItems] = useState<TripItem[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [newTrip, setNewTrip] = useState({ name: '', destination: '', start_date: '', end_date: '' });
  const [itemDraft, setItemDraft] = useState({ title: '', day: '', start_time: '', location: '', notes: '', kind: 'stop' });
  const [inviteRole, setInviteRole] = useState<Role>('editor');
  const [inviteUrl, setInviteUrl] = useState('');

  const selected = trips.find((trip) => trip.id === selectedId) ?? trips[0] ?? null;
  const currentMember = members.find((member) => member.user_id === user?.id);
  const canEdit = currentMember?.role === 'owner' || currentMember?.role === 'editor';
  const isOwner = currentMember?.role === 'owner';

  const loadTrips = useCallback(async (keepSelection = true) => {
    if (!user) { setTrips([]); setSelectedId(''); setLoading(false); return; }
    setLoading(true); setError('');
    const { data, error: queryError } = await supabase.from('trips').select('*').order('updated_at', { ascending: false });
    if (queryError) setError(queryError.message);
    else {
      const rows = (data ?? []) as Trip[];
      setTrips(rows);
      setSelectedId((current) => keepSelection && rows.some((row) => row.id === current) ? current : rows[0]?.id ?? '');
    }
    setLoading(false);
  }, [user]);

  const loadTripDetails = useCallback(async (tripId: string) => {
    const [itemsResult, membersResult] = await Promise.all([
      supabase.from('trip_items').select('*').eq('trip_id', tripId).order('position', { ascending: true }),
      supabase.from('trip_members').select('*').eq('trip_id', tripId).order('joined_at', { ascending: true }),
    ]);
    if (itemsResult.error) setError(itemsResult.error.message); else setItems((itemsResult.data ?? []) as TripItem[]);
    if (membersResult.error) setError(membersResult.error.message); else setMembers((membersResult.data ?? []) as Member[]);
  }, []);

  useEffect(() => { if (authReady) void loadTrips(false); }, [authReady, loadTrips]);
  useEffect(() => { if (selected?.id) void loadTripDetails(selected.id); else { setItems([]); setMembers([]); } }, [selected?.id, loadTripDetails]);

  useEffect(() => {
    if (!selected?.id) return;
    const tripId = selected.id;
    const channel = supabase.channel('shared-trip-' + tripId)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'trips', filter: 'id=eq.' + tripId }, () => { void loadTrips(); })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'trip_items', filter: 'trip_id=eq.' + tripId }, () => { void loadTripDetails(tripId); })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'trip_members', filter: 'trip_id=eq.' + tripId }, () => { void loadTripDetails(tripId); })
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [selected?.id, loadTrips, loadTripDetails]);

  useEffect(() => {
    if (!authReady || !user || !invite) return;
    let active = true;
    setWorking(true); setError('');
    supabase.rpc('accept_trip_invite', { _token: invite }).then(async ({ data, error: acceptError }) => {
      if (!active) return;
      if (acceptError) setError(acceptError.message.includes('INVITE_INVALID') ? 'This invitation is invalid, expired or has already been used.' : acceptError.message);
      else {
        setNotice('You joined the shared trip.');
        window.history.replaceState({}, '', window.location.pathname);
        await loadTrips(false);
        if (typeof data === 'string') setSelectedId(data);
      }
      setWorking(false);
    });
    return () => { active = false; };
  }, [authReady, user, invite, loadTrips]);

  async function createTrip(event: FormEvent) {
    event.preventDefault();
    if (!user || !newTrip.name.trim()) return;
    setWorking(true); setError('');
    const { data, error: insertError } = await supabase.from('trips').insert({
      owner_id: user.id, name: newTrip.name.trim(), destination: newTrip.destination.trim(),
      start_date: newTrip.start_date || null, end_date: newTrip.end_date || null,
    }).select('*').single();
    if (insertError) setError(insertError.message);
    else {
      setNewTrip({ name: '', destination: '', start_date: '', end_date: '' });
      await loadTrips(false);
      setSelectedId(data.id);
      setNotice('Your shared trip is ready. Invite your companions.');
    }
    setWorking(false);
  }

  async function saveTripField(field: 'name' | 'destination' | 'notes' | 'start_date' | 'end_date', value: string) {
    if (!selected || !canEdit) return;
    const patch = field === 'name' ? { name: value } : field === 'destination' ? { destination: value } : field === 'notes' ? { notes: value } : field === 'start_date' ? { start_date: value || null } : { end_date: value || null };
    const { error: updateError } = await supabase.from('trips').update(patch).eq('id', selected.id).eq('version', selected.version);
    if (updateError) setError(updateError.message);
    else await loadTrips();
  }

  async function addItem(event: FormEvent) {
    event.preventDefault();
    if (!selected || !user || !canEdit || !itemDraft.title.trim()) return;
    setWorking(true); setError('');
    const { error: insertError } = await supabase.from('trip_items').insert({
      trip_id: selected.id, created_by: user.id, title: itemDraft.title.trim(), kind: itemDraft.kind,
      day: itemDraft.day || null, start_time: itemDraft.start_time || null, location: itemDraft.location.trim(),
      notes: itemDraft.notes.trim(), position: items.length,
    });
    if (insertError) setError(insertError.message);
    else { setItemDraft({ title: '', day: '', start_time: '', location: '', notes: '', kind: 'stop' }); setNotice('Itinerary updated for everyone.'); await loadTripDetails(selected.id); }
    setWorking(false);
  }

  async function toggleItem(item: TripItem) {
    if (!canEdit) return;
    const { error: updateError } = await supabase.from('trip_items').update({ done: !item.done }).eq('id', item.id).eq('version', item.version);
    if (updateError) setError(updateError.message); else if (selected) await loadTripDetails(selected.id);
  }

  async function removeItem(item: TripItem) {
    if (!selected || !canEdit) return;
    const { error: deleteError } = await supabase.from('trip_items').delete().eq('id', item.id);
    if (deleteError) setError(deleteError.message); else await loadTripDetails(selected.id);
  }

  async function makeInvite() {
    if (!selected || !isOwner) return;
    setWorking(true); setError('');
    const { data, error: inviteError } = await supabase.rpc('create_trip_invite', { _trip: selected.id, _role: inviteRole });
    if (inviteError) setError(inviteError.message);
    else if (typeof data === 'string') {
      const url = new URL(window.location.href); url.search = ''; url.searchParams.set('invite', data);
      setInviteUrl(url.toString()); setNotice('Invitation created. It expires in seven days and can be used once.');
    }
    setWorking(false);
  }

  async function copyInvite() {
    if (!inviteUrl) return;
    try { await navigator.clipboard.writeText(inviteUrl); setNotice('Invitation link copied.'); }
    catch { setError('Could not copy automatically. Select and copy the invitation link.'); }
  }

  const sortedItems = useMemo(() => [...items].sort((a, b) => (a.day ?? '').localeCompare(b.day ?? '') || (a.start_time ?? '').localeCompare(b.start_time ?? '') || a.position - b.position), [items]);

  if (!authReady) return <main className="page-container shared-trips"><p>Loading your account…</p></main>;
  if (!user) return <main className="page-container shared-trips"><Link to="/" className="shared-back"><ArrowLeft size={16}/> Back to Elsewhere</Link><section className="shared-intro"><span className="eyebrow"><Users size={14}/> Travel together</span><h1>Trips are better shared.</h1><p>Sign in to create a shared itinerary, invite companions and plan together in real time.</p><Link to="/auth" search={{ next: 'account' }} className="shared-primary">Sign in to continue</Link></section></main>;

  return <main className="page-container shared-trips">
    <div className="shared-top"><Link to="/plan" className="shared-back"><ArrowLeft size={16}/> Personal trip planner</Link><button type="button" className="shared-secondary" onClick={() => void loadTrips()}><RefreshCw size={15}/> Refresh</button></div>
    <header className="shared-intro"><span className="eyebrow"><Users size={14}/> Shared travel workspace</span><h1>Make the plans together.</h1><p>Create a trip, invite your people and keep the itinerary in sync across everyone’s devices.</p></header>
    {error && <p className="shared-alert" role="alert">{error}</p>}
    {notice && <p className="shared-notice" role="status">{notice}</p>}
    <div className="shared-layout">
      <aside className="shared-list-panel">
        <div className="shared-panel-title"><h2>Your shared trips</h2><span>{trips.length}</span></div>
        {loading ? <p className="shared-muted">Loading trips…</p> : trips.length ? trips.map((trip) => <button type="button" key={trip.id} className={'shared-trip-choice ' + (selected?.id === trip.id ? 'active' : '')} onClick={() => setSelectedId(trip.id)}><strong>{trip.name}</strong><span><MapPin size={13}/>{trip.destination || 'Destination not set'}</span></button>) : <p className="shared-muted">No shared trips yet. Create your first one below.</p>}
        <form className="shared-create-form" onSubmit={createTrip}><h3><Plus size={16}/> New shared trip</h3><label>Trip name<input required maxLength={100} value={newTrip.name} onChange={(e) => setNewTrip({ ...newTrip, name: e.target.value })} placeholder="Summer in Italy"/></label><label>Destination<input maxLength={160} value={newTrip.destination} onChange={(e) => setNewTrip({ ...newTrip, destination: e.target.value })} placeholder="Rome, Italy"/></label><div className="shared-date-fields"><label>From<input type="date" value={newTrip.start_date} onChange={(e) => setNewTrip({ ...newTrip, start_date: e.target.value })}/></label><label>To<input type="date" min={newTrip.start_date || undefined} value={newTrip.end_date} onChange={(e) => setNewTrip({ ...newTrip, end_date: e.target.value })}/></label></div><button className="shared-primary" disabled={working}><Plus size={15}/> Create trip</button></form>
      </aside>
      <section className="shared-detail-panel">
        {!selected ? <div className="shared-empty"><Users size={28}/><h2>Your next adventure starts here.</h2><p>Create a shared trip to start planning with friends or family.</p></div> : <>
          <div className="shared-trip-heading"><div><span className="eyebrow">COLLABORATIVE ITINERARY</span><h2>{selected.name}</h2><p><MapPin size={14}/>{selected.destination || 'Destination to be decided'}{selected.start_date ? ' · ' + selected.start_date : ''}{selected.end_date ? ' – ' + selected.end_date : ''}</p></div><span className="shared-role"><Shield size={13}/>{currentMember?.role ?? 'Member'}</span></div>
          <div className="shared-edit-grid"><label>Trip name<input key={selected.id + selected.name} defaultValue={selected.name} maxLength={100} disabled={!canEdit} onBlur={(e) => { if (e.target.value.trim() && e.target.value !== selected.name) void saveTripField('name', e.target.value.trim()); }}/></label><label>Destination<input key={selected.id + selected.destination} defaultValue={selected.destination} maxLength={160} disabled={!canEdit} onBlur={(e) => { if (e.target.value !== selected.destination) void saveTripField('destination', e.target.value); }}/></label></div>
          <div className="shared-content-grid">
            <section className="shared-section"><div className="shared-section-heading"><div><span className="eyebrow">THE PLAN</span><h3>Shared itinerary</h3></div><span>{items.length} items</span></div>
              {canEdit && <form className="shared-item-form" onSubmit={addItem}><label>What are you planning?<input required maxLength={160} value={itemDraft.title} onChange={(e) => setItemDraft({ ...itemDraft, title: e.target.value })} placeholder="Visit the old town"/></label><div className="shared-date-fields"><label>Date<input type="date" value={itemDraft.day} onChange={(e) => setItemDraft({ ...itemDraft, day: e.target.value })}/></label><label>Time<input type="time" value={itemDraft.start_time} onChange={(e) => setItemDraft({ ...itemDraft, start_time: e.target.value })}/></label></div><label>Location<input maxLength={200} value={itemDraft.location} onChange={(e) => setItemDraft({ ...itemDraft, location: e.target.value })} placeholder="Address or place"/></label><label>Notes<textarea rows={2} maxLength={2000} value={itemDraft.notes} onChange={(e) => setItemDraft({ ...itemDraft, notes: e.target.value })} placeholder="Details for everyone"/></label><button className="shared-primary" disabled={working}><Plus size={15}/> Add to shared itinerary</button></form>}
              <div className="shared-items">{sortedItems.length ? sortedItems.map((item) => <article className="shared-item" key={item.id}><label className="shared-item-check"><input type="checkbox" checked={item.done} disabled={!canEdit} onChange={() => void toggleItem(item)}/><span/></label><div className={item.done ? 'is-done' : ''}><strong>{item.title}</strong><p>{[item.day, item.start_time, item.location].filter(Boolean).join(' · ') || 'Date and location to be decided'}</p>{item.notes && <small>{item.notes}</small>}</div>{canEdit && <button type="button" aria-label={'Remove ' + item.title} onClick={() => void removeItem(item)}><X size={16}/></button>}</article>) : <p className="shared-muted">Nothing planned yet. Add the first stop and it will appear for everyone.</p>}</div>
            </section>
            <aside className="shared-section shared-members"><div className="shared-section-heading"><div><span className="eyebrow">YOUR CREW</span><h3>Travellers</h3></div><span>{members.length}/30</span></div>{members.map((member) => <div className="shared-member" key={member.user_id}><span className="shared-avatar">{(member.display_name || 'T').slice(0,1).toUpperCase()}</span><div><strong>{member.display_name || 'Traveller'}</strong><small>{member.role}</small></div></div>)}{isOwner && <div className="shared-invite-box"><h4><Link2 size={15}/> Invite someone</h4><label>Access level<select value={inviteRole} onChange={(e) => { setInviteRole(e.target.value as Role); setInviteUrl(''); }}><option value="editor">Can edit itinerary</option><option value="viewer">Can view only</option></select></label><button type="button" className="shared-secondary full" disabled={working} onClick={() => void makeInvite()}><Link2 size={15}/> Create invite link</button>{inviteUrl && <div className="shared-copy-row"><input readOnly value={inviteUrl}/><button type="button" onClick={() => void copyInvite()} aria-label="Copy invite link"><Copy size={16}/></button></div>}<small>Links expire after 7 days and can be used once. Only the trip owner can invite.</small></div>}</aside>
          </div>
          <SharedTripTools tripId={selected.id} userId={user.id} members={members} canEdit={canEdit} currency={selected.currency || 'EUR'} />
        </>}
      </section>
    </div>
    <p className="shared-footnote">Changes are stored in your account and shared with trip members. Access is controlled by your trip role. Booking confirmations and payments are not created here.</p>
  </main>;
}
