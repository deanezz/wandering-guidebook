import { createFileRoute, Link } from '@tanstack/react-router';
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { ArrowLeft, Copy, Link2, LogOut, MapPin, Plus, RefreshCw, Shield, Trash2, Users, X } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useSession } from '@/hooks/use-session';
import { pageMeta } from '@/lib/page-meta';
import './collaborative-trips.css';
import { SharedTripTools } from '@/components/shared-trip-tools';
import { TripSummary } from '@/components/trip-summary';

type Trip = { id: string; name: string; destination: string; start_date: string | null; end_date: string | null; notes: string; owner_id: string; currency: string; version: number; updated_at: string };
type TripItem = { id: string; trip_id: string; kind: string; title: string; day: string | null; start_time: string | null; location: string; notes: string; done: boolean; position: number; version: number };
type Member = { trip_id: string; user_id: string; role: string; display_name: string };
type Role = 'editor' | 'viewer';
const PENDING_INVITE = 'pending-trip-invite';
const INVITE_SHAPE = /^[A-Za-z0-9_-]{16,200}$/;
// Turns a database message into something a traveller can act on; raw details never reach the page.
function friendly(message: string, fallback: string): string {
  if (/PGRST205|42P01|schema cache.*(?:trips|trip_items)|relation [\"']?public\.(?:trips|trip_items|trip_members|trip_expenses|trip_bookings|trip_documents)[\"']? does not exist/i.test(message)) return 'Cloud trip storage is not configured for this project yet. Your personal planner remains saved on this device.';
  if (message.includes('TRIP_CONFLICT')) return 'Someone else changed this at the same time. The latest version is now shown — please make your change again.';
  if (message.includes('INVITE_INVALID')) return 'This invitation is invalid, expired or has already been used.';
  if (/row-level security|permission denied/i.test(message)) return 'You do not have permission to do that on this trip.';
  if (/fetch|network/i.test(message)) return 'The connection dropped. Check your internet and try again.';
  return fallback;
}

export const Route = createFileRoute('/trips')({
  validateSearch: (search): { invite?: string } => typeof search['invite'] === 'string' ? { invite: search['invite'] } : {},
  head: () => pageMeta('Shared trips', 'Plan together with shared itineraries, members and invitations.'),
  component: CollaborativeTrips,
});

function CollaborativeTrips() {
  const { user, ready: authReady } = useSession();
  const { invite } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [syncKey, setSyncKey] = useState(0);
  const [confirmDelete, setConfirmDelete] = useState(false);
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
    if (queryError) setError(friendly(queryError.message, 'Your shared trips could not be loaded. Please try again.'));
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
    if (itemsResult.error) setError(friendly(itemsResult.error.message, 'The itinerary could not be loaded. Please try again.')); else setItems((itemsResult.data ?? []) as TripItem[]);
    if (membersResult.error) setError(friendly(membersResult.error.message, 'The travellers could not be loaded. Please try again.')); else setMembers((membersResult.data ?? []) as Member[]);
  }, []);

  useEffect(() => { if (authReady) void loadTrips(false); }, [authReady, loadTrips]);
  useEffect(() => { if (selected?.id) void loadTripDetails(selected.id); else { setItems([]); setMembers([]); } }, [selected?.id, loadTripDetails]);

  // Live updates: the database rings a private per-trip topic that only trip members may join;
  // the ring carries no data, so each ring simply reloads what this person is allowed to read.
  useEffect(() => {
    if (!selected?.id || !user) return;
    const tripId = selected.id;
    let joined = false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const reload = () => {
      if (timer) return;
      timer = setTimeout(() => { timer = null; void loadTrips(); void loadTripDetails(tripId); setSyncKey((value) => value + 1); }, 250);
    };
    const channel = supabase.channel('trip:' + tripId, { config: { private: true } })
      .on('broadcast', { event: 'changed' }, reload)
      .subscribe((status) => { if (status !== 'SUBSCRIBED') return; if (joined) reload(); joined = true; });
    return () => { if (timer) clearTimeout(timer); void supabase.removeChannel(channel); };
  }, [selected?.id, user, loadTrips, loadTripDetails]);

  // An invitation opened while signed out is kept for this tab until the person has signed in.
  useEffect(() => {
    if (!authReady || !user) return;
    let stored = '';
    try { stored = sessionStorage.getItem(PENDING_INVITE) ?? ''; } catch { /* storage unavailable */ }
    const token = invite ?? stored;
    if (!token) return;
    try { sessionStorage.removeItem(PENDING_INVITE); } catch { /* storage unavailable */ }
    if (!INVITE_SHAPE.test(token)) { setError(friendly('INVITE_INVALID', '')); void navigate({ to: '.', search: {}, replace: true }); return; }
    setWorking(true); setError('');
    void supabase.rpc('accept_trip_invite', { _token: token }).then(async ({ data, error: acceptError }) => {
      if (acceptError) setError(friendly(acceptError.message, 'This invitation could not be accepted. Please try again.'));
      else {
        setNotice('You joined the shared trip.');
        await loadTrips(false);
        if (typeof data === 'string') setSelectedId(data);
      }
      setWorking(false);
      void navigate({ to: '.', search: {}, replace: true });
    });
  }, [authReady, user, invite, loadTrips, navigate]);

  async function createTrip(event: FormEvent) {
    event.preventDefault();
    if (!user || !newTrip.name.trim()) return;
    setWorking(true); setError('');
    const { data, error: insertError } = await supabase.from('trips').insert({
      owner_id: user.id, name: newTrip.name.trim(), destination: newTrip.destination.trim(),
      start_date: newTrip.start_date || null, end_date: newTrip.end_date || null,
    }).select('*').single();
    if (insertError) setError(friendly(insertError.message, 'Your trip could not be created. Please try again.'));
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
    setError('');
    const { data, error: updateError } = await supabase.from('trips').update(patch).eq('id', selected.id).eq('version', selected.version).select('id');
    if (updateError) setError(friendly(updateError.message, 'Your change could not be saved. Please try again.'));
    else if (!data?.length) setError(friendly('TRIP_CONFLICT', ''));
    await loadTrips();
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
    if (insertError) setError(friendly(insertError.message, 'That could not be added to the itinerary. Please try again.'));
    else { setItemDraft({ title: '', day: '', start_time: '', location: '', notes: '', kind: 'stop' }); setNotice('Itinerary updated for everyone.'); await loadTripDetails(selected.id); }
    setWorking(false);
  }

  async function toggleItem(item: TripItem) {
    if (!canEdit) return;
    setError('');
    const { data, error: updateError } = await supabase.from('trip_items').update({ done: !item.done }).eq('id', item.id).eq('version', item.version).select('id');
    if (updateError) setError(friendly(updateError.message, 'Your change could not be saved. Please try again.'));
    else if (!data?.length) setError(friendly('TRIP_CONFLICT', ''));
    if (selected) await loadTripDetails(selected.id);
  }

  async function removeItem(item: TripItem) {
    if (!selected || !canEdit) return;
    const { error: deleteError } = await supabase.from('trip_items').delete().eq('id', item.id);
    if (deleteError) setError(friendly(deleteError.message, 'That could not be removed. Please try again.')); else await loadTripDetails(selected.id);
  }

  async function deleteTrip() {
    if (!selected || !isOwner) return;
    setWorking(true); setError('');
    // Stored documents are removed first, so no private file is left behind without its trip.
    const docs = await supabase.from('trip_documents').select('path').eq('trip_id', selected.id);
    const paths = (docs.data ?? []).map((doc) => doc.path);
    const cleared = docs.error ? docs.error : paths.length ? (await supabase.storage.from('trip-documents').remove(paths)).error : null;
    if (cleared) { setError('The trip documents could not be removed, so the trip was not deleted. Please try again.'); setWorking(false); return; }
    const { error: deleteError } = await supabase.from('trips').delete().eq('id', selected.id);
    if (deleteError) setError(friendly(deleteError.message, 'This trip could not be deleted. Please try again.'));
    else { setNotice('The shared trip was deleted for everyone.'); setInviteUrl(''); await loadTrips(false); }
    setConfirmDelete(false); setWorking(false);
  }

  async function removeMember(member: Member) {
    if (!selected || !user || member.role === 'owner') return;
    const leaving = member.user_id === user.id;
    if (!leaving && !isOwner) return;
    setWorking(true); setError('');
    const { error: deleteError } = await supabase.from('trip_members').delete().eq('trip_id', selected.id).eq('user_id', member.user_id);
    if (deleteError) setError(friendly(deleteError.message, 'That could not be done. Please try again.'));
    else if (leaving) { setNotice('You left the shared trip.'); await loadTrips(false); }
    else { setNotice((member.display_name || 'Traveller') + ' was removed from the trip.'); await loadTripDetails(selected.id); }
    setWorking(false);
  }

  async function makeInvite() {
    if (!selected || !isOwner) return;
    setWorking(true); setError('');
    const { data, error: inviteError } = await supabase.rpc('create_trip_invite', { _trip: selected.id, _role: inviteRole });
    if (inviteError) setError(friendly(inviteError.message, inviteError.message.includes('INVITE_LIMIT') ? 'This trip already has the maximum number of open invitations.' : 'The invitation could not be created. Please try again.'));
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
  if (!user) return <main className="page-container shared-trips"><Link to="/" className="shared-back"><ArrowLeft size={16}/> Back to Elsewhere</Link><section className="shared-intro"><span className="eyebrow"><Users size={14}/> Travel together</span><h1>Trips are better shared.</h1><p>{invite ? 'You have been invited to a shared trip. Sign in to join it — your invitation is kept for you.' : 'Sign in to create a shared itinerary, invite companions and plan together in real time.'}</p><Link to="/auth" search={{ next: 'trips' }} className="shared-primary" onClick={() => { if (invite) { try { sessionStorage.setItem(PENDING_INVITE, invite); } catch { /* storage unavailable */ } } }}>Sign in to continue</Link></section></main>;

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
          <div className="shared-edit-grid"><label>Trip name<input key={selected.id + selected.name} defaultValue={selected.name} maxLength={100} disabled={!canEdit} onBlur={(e) => { if (e.target.value.trim() && e.target.value !== selected.name) void saveTripField('name', e.target.value.trim()); }}/></label><label>Destination<input key={selected.id + selected.destination} defaultValue={selected.destination} maxLength={160} disabled={!canEdit} onBlur={(e) => { if (e.target.value !== selected.destination) void saveTripField('destination', e.target.value); }}/></label><label>From<input type="date" key={selected.id + 'from' + (selected.start_date ?? '')} defaultValue={selected.start_date ?? ''} disabled={!canEdit} onBlur={(e) => { if (e.target.value !== (selected.start_date ?? '')) void saveTripField('start_date', e.target.value); }}/></label><label>To<input type="date" key={selected.id + 'to' + (selected.end_date ?? '')} defaultValue={selected.end_date ?? ''} min={selected.start_date ?? undefined} disabled={!canEdit} onBlur={(e) => { if (e.target.value !== (selected.end_date ?? '')) void saveTripField('end_date', e.target.value); }}/></label></div>
          <div className="shared-content-grid">
            <section className="shared-section"><div className="shared-section-heading"><div><span className="eyebrow">THE PLAN</span><h3>Shared itinerary</h3></div><span>{items.length} items</span></div>
              {canEdit && <form className="shared-item-form" onSubmit={addItem}><label>What are you planning?<input required maxLength={160} value={itemDraft.title} onChange={(e) => setItemDraft({ ...itemDraft, title: e.target.value })} placeholder="Visit the old town"/></label><div className="shared-date-fields"><label>Date<input type="date" value={itemDraft.day} onChange={(e) => setItemDraft({ ...itemDraft, day: e.target.value })}/></label><label>Time<input type="time" value={itemDraft.start_time} onChange={(e) => setItemDraft({ ...itemDraft, start_time: e.target.value })}/></label></div><label>Location<input maxLength={200} value={itemDraft.location} onChange={(e) => setItemDraft({ ...itemDraft, location: e.target.value })} placeholder="Address or place"/></label><label>Notes<textarea rows={2} maxLength={2000} value={itemDraft.notes} onChange={(e) => setItemDraft({ ...itemDraft, notes: e.target.value })} placeholder="Details for everyone"/></label><button className="shared-primary" disabled={working}><Plus size={15}/> Add to shared itinerary</button></form>}
              <div className="shared-items">{sortedItems.length ? sortedItems.map((item) => <article className="shared-item" key={item.id}><label className="shared-item-check"><input type="checkbox" checked={item.done} disabled={!canEdit} onChange={() => void toggleItem(item)}/><span/></label><div className={item.done ? 'is-done' : ''}><strong>{item.title}</strong><p>{[item.day, item.start_time, item.location].filter(Boolean).join(' · ') || 'Date and location to be decided'}</p>{item.notes && <small>{item.notes}</small>}</div>{canEdit && <button type="button" aria-label={'Remove ' + item.title} onClick={() => void removeItem(item)}><X size={16}/></button>}</article>) : <p className="shared-muted">Nothing planned yet. Add the first stop and it will appear for everyone.</p>}</div>
            </section>
            <aside className="shared-section shared-members"><div className="shared-section-heading"><div><span className="eyebrow">YOUR CREW</span><h3>Travellers</h3></div><span>{members.length}/30</span></div>{members.map((member) => <div className="shared-member" key={member.user_id}><span className="shared-avatar">{(member.display_name || 'T').slice(0,1).toUpperCase()}</span><div><strong>{member.display_name || 'Traveller'}</strong><small>{member.role}</small></div>{member.role !== 'owner' && isOwner && <button type="button" className="shared-member-remove" disabled={working} aria-label={'Remove ' + (member.display_name || 'traveller') + ' from this trip'} onClick={() => void removeMember(member)}><X size={15}/></button>}</div>)}{isOwner && <div className="shared-invite-box"><h4><Link2 size={15}/> Invite someone</h4><label>Access level<select value={inviteRole} onChange={(e) => { setInviteRole(e.target.value as Role); setInviteUrl(''); }}><option value="editor">Can edit itinerary</option><option value="viewer">Can view only</option></select></label><button type="button" className="shared-secondary full" disabled={working} onClick={() => void makeInvite()}><Link2 size={15}/> Create invite link</button>{inviteUrl && <div className="shared-copy-row"><input readOnly value={inviteUrl}/><button type="button" onClick={() => void copyInvite()} aria-label="Copy invite link"><Copy size={16}/></button></div>}<small>Links expire after 7 days and can be used once. Only the trip owner can invite.</small></div>}</aside>
          </div>
          {currentMember && <TripSummary key={user.id + selected.id} tripId={selected.id} revision={selected.version + ':' + items.map((item) => item.id + ':' + item.version).sort().join(',')} />}
          <SharedTripTools tripId={selected.id} userId={user.id} members={members} canEdit={canEdit} currency={selected.currency || 'EUR'} syncKey={syncKey} />
          <div className="shared-danger">{isOwner ? (confirmDelete ? <><p role="alert">Delete “{selected.name}” for everyone? The itinerary, expenses, booking records and documents are removed and cannot be restored.</p><button type="button" className="shared-secondary" disabled={working} onClick={() => setConfirmDelete(false)}>Keep trip</button><button type="button" className="shared-danger-button" disabled={working} onClick={() => void deleteTrip()}><Trash2 size={15}/> Delete for everyone</button></> : <button type="button" className="shared-danger-button" onClick={() => setConfirmDelete(true)}><Trash2 size={15}/> Delete this trip</button>) : currentMember ? <button type="button" className="shared-danger-button" disabled={working} onClick={() => void removeMember(currentMember)}><LogOut size={15}/> Leave this trip</button> : null}</div>
        </>}
      </section>
    </div>
    <p className="shared-footnote">Changes are stored in your account and shared with trip members. Access is controlled by your trip role. Booking confirmations and payments are not created here.</p>
  </main>;
}
