import { createFileRoute, Link } from '@tanstack/react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useEffect, useState, type FormEvent } from 'react';
import { ArrowUpRight, Bell, CalendarDays, Crown, Heart, Plane, UserRound, Wallet } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useSession } from '@/hooks/use-session';
import { getAccount, getReceipt, saveProfile } from '@/lib/account.functions';
import { openMembershipPortal } from '@/lib/membership.functions';
import { ORDER_STATUS_LABEL, formatDay, formatMinor } from '@/lib/orders';
import { savedDetailsOptions } from '@/lib/post-queries';
import { KIND_TAB, kindConfig } from '@/lib/picks';
import { SaveButton } from '@/components/save-button';
import { pageMeta } from '@/lib/page-meta';
import { TravelWalletPanel } from '@/components/travel-wallet-panel';

const TABS = [{ key: 'dashboard', label: 'Overview' }, { key: 'wallet', label: 'Travel wallet' }, { key: 'profile', label: 'Personal details' }, { key: 'membership', label: 'Membership' }, { key: 'billing', label: 'Payments & receipts' }, { key: 'saved', label: 'Saved' }] as const;
type TabKey = (typeof TABS)[number]['key'];
const PROVIDER_NAME: Record<string, string> = { google: 'Google', lovable: 'Lovable' };

export const Route = createFileRoute('/_authenticated/account')({
  validateSearch: (search): { tab?: TabKey } => { const tab = TABS.find((t) => t.key === search['tab'])?.key; return tab ? { tab } : {}; },
  head: () => ({ meta: [...pageMeta('My account', 'Your details, membership, receipts and saved places.').meta, { name: 'robots', content: 'noindex' }] }),
  component: Account,
});

type AccountData = Awaited<ReturnType<typeof getAccount>>;

// Opens a link that is only known after asking the server, without the browser blocking it as a pop-up.
async function openWhenReady(fetchUrl: () => Promise<{ url: string }>): Promise<boolean> {
  const tab = window.open('', '_blank');
  try {
    const { url } = await fetchUrl();
    if (!url) { tab?.close(); return false; }
    if (tab) { tab.opener = null; tab.location.href = url; } else window.location.href = url;
    return true;
  } catch { tab?.close(); return false; }
}

function Account() {
  const { tab = 'dashboard' } = Route.useSearch();
  const { user } = useSession();
  const load = useServerFn(getAccount);
  const account = useQuery({ queryKey: ['account', user?.id ?? ''], queryFn: () => load(), enabled: !!user });
  const data = account.data;
  return <main className="page-container account">
    <section className="collection-intro"><div className="eyebrow"><UserRound size={14}/>My account</div><h1>{data?.displayName ? `Hello, ${data.displayName}.` : 'Your account'}</h1><p>Your journeys, saved places, membership and travel essentials in one private space.</p></section>
    <nav className="account-tabs" aria-label="Account sections">{TABS.map((t) => <Link key={t.key} to="/account" search={{ tab: t.key }} activeProps={{ className: '' }} aria-current={t.key === tab ? 'page' : undefined} className={t.key === tab ? 'is-current' : ''}>{t.label}</Link>)}</nav>
    {account.isError ? <div className="empty-state"><h2>Your account could not be loaded</h2><p>Please check your connection and try again.</p><button className="light-button" onClick={() => account.refetch()}>Try again</button></div>
      : !data || !user ? <div className="account-panel" role="status" aria-label="Loading your account"><span className="skeleton-line wide"/><span className="skeleton-line wide"/><span className="skeleton-line"/></div>
      : tab === 'dashboard' ? <Dashboard data={data}/>
      : tab === 'wallet' ? <TravelWalletPanel userId={user.id}/>
      : tab === 'profile' ? <Profile data={data} email={user.email ?? ''} providers={readProviders(user.app_metadata)}/>
      : tab === 'membership' ? <MembershipPanel data={data}/>
      : tab === 'billing' ? <Billing data={data}/>
      : <SavedPanel/>}
  </main>;
}


function Dashboard({ data }: { data: AccountData }) {
  const saved = useQuery({ ...savedDetailsOptions(), enabled: true });
  const [trip, setTrip] = useState<{ name?: string; destination?: string; start?: string; end?: string; stops: number; bookings: number; tasksRemaining: number } | null>(null);
  useEffect(() => {
    try {
      const raw = localStorage.getItem('elsewhere-trip-draft-v2') ?? localStorage.getItem('elsewhere-trip-draft-v1');
      if (!raw) return;
      const parsed = JSON.parse(raw) as { name?: unknown; destination?: unknown; start?: unknown; end?: unknown; stops?: unknown; bookings?: unknown; tasks?: unknown };
      setTrip({ name: typeof parsed.name === 'string' ? parsed.name : '', destination: typeof parsed.destination === 'string' ? parsed.destination : '', start: typeof parsed.start === 'string' ? parsed.start : '', end: typeof parsed.end === 'string' ? parsed.end : '', stops: Array.isArray(parsed.stops) ? parsed.stops.length : 0, bookings: Array.isArray(parsed.bookings) ? parsed.bookings.length : 0, tasksRemaining: Array.isArray(parsed.tasks) ? parsed.tasks.filter((task) => typeof task === 'string' || (task && typeof task === 'object' && 'done' in task && !task.done)).length : 0 });
    } catch { setTrip(null); }
  }, []);
  const paid = data.orders.filter((order) => order.status === 'paid' || order.status === 'refunded');
  const totals = paid.reduce<Record<string, number>>((all, order) => {
    if (typeof order.total === 'number') all[order.currency] = (all[order.currency] ?? 0) + order.total;
    return all;
  }, {});
  const savedCount = (saved.data?.destinations.length ?? 0) + (saved.data?.recommendations.length ?? 0);
  const preferredKinds = Array.from(new Set((saved.data?.recommendations ?? []).map((item) => item.kind))).slice(0, 3);
  const hasTrip = !!(trip?.name || trip?.destination);
  const upcoming = hasTrip && (!trip?.start || trip.start >= new Date().toISOString().slice(0, 10));
  return <div className="member-dashboard">
    <section className="dashboard-welcome"><div><div className="eyebrow">Your Elsewhere</div><h2>Your world, in one place.</h2><p>Trips, travel essentials and the places you want to discover next.</p></div><span className="dashboard-monogram">e.</span></section>
    <div className="dashboard-stats">
      <Link to="/plan" className="dashboard-stat"><CalendarDays/><strong>Trip workspace</strong><span>Itinerary & preparation</span></Link>
      <Link to="/account" search={{ tab: 'wallet' }} className="dashboard-stat"><Wallet/><strong>Travel wallet</strong><span>Bookings & documents</span></Link>
      <Link to="/account" search={{ tab: 'saved' }} className="dashboard-stat"><Heart/><strong>{saved.isLoading ? '…' : savedCount}</strong><span>Saved places</span></Link>
      <Link to="/account" search={{ tab: 'membership' }} className="dashboard-stat"><Crown/><strong>{data.membership.member ? (data.membership.lifetime ? 'Lifetime' : 'Premium') : 'Free beta'}</strong><span>Access</span></Link>
    </div>
    <div className="dashboard-columns">
      <section className="account-panel dashboard-trip"><div className="dashboard-panel-heading"><div><div className="eyebrow"><Plane size={14}/> Your journeys</div><h2>Upcoming trips</h2></div><Link to="/plan" className="text-link">Plan a trip <ArrowUpRight size={14}/></Link></div>
        {hasTrip && upcoming ? <div className="dashboard-trip-card"><strong>{trip?.name || trip?.destination}</strong><span>{trip?.destination || 'Destination not set'}</span><small>{trip?.start || 'Dates to be decided'}{trip?.end ? ' – '+trip.end : ''}</small><div className="dashboard-trip-metrics"><span>{trip?.stops ?? 0} itinerary stops</span><span>{trip?.bookings ?? 0} saved references</span></div><Link to="/plan" className="text-link">Continue planning <ArrowUpRight size={14}/></Link><p className="quiet">This is your trip draft from this device, not a confirmed booking.</p></div> : <div className="dashboard-empty"><CalendarDays size={25}/><strong>No upcoming trips yet</strong><p>Start a trip plan and keep the details together.</p><Link to="/plan" className="editor-button">Create a trip</Link></div>}
      </section>
      <section className="account-panel"><div className="dashboard-panel-heading"><div><div className="eyebrow"><Bell size={14}/> Account activity</div><h2>Notifications</h2></div></div>
        {data.membership.monthly?.status === 'past_due' ? <p className="dashboard-notice">A legacy membership payment needs attention. Free beta access is unaffected. <Link to="/account" search={{ tab: 'membership' }}>Review membership</Link></p> : null}
        {hasTrip && trip?.start && trip.start >= new Date().toISOString().slice(0, 10) && trip.tasksRemaining > 0 ? <p className="dashboard-notice">Trip preparation: {trip.tasksRemaining} checklist {trip.tasksRemaining === 1 ? 'item remains' : 'items remain'}. <Link to="/plan">Review your trip checklist</Link></p> : null}
        {paid.length ? <ul className="dashboard-activity">{paid.slice(0,3).map((order) => <li key={order.id}><span>{order.plan} · {ORDER_STATUS_LABEL[order.status]}</span><small>{formatDay(order.date)} · {formatMinor(order.total, order.currency)}</small></li>)}</ul> : <p className="quiet">No account notifications yet. Confirmed membership payments will appear here.</p>}
      </section>
    </div>
    <div className="dashboard-columns">
      <section className="account-panel"><div className="dashboard-panel-heading"><div><div className="eyebrow"><Heart size={14}/> Your collection</div><h2>Saved places</h2></div><Link to="/account" search={{ tab: 'saved' }} className="text-link">View all <ArrowUpRight size={14}/></Link></div>
        {saved.isLoading ? <p className="quiet">Loading your saved collection…</p> : savedCount ? <div className="dashboard-saved-list">{(saved.data?.destinations ?? []).slice(0,3).map((item) => <Link key={item.id} to="/destinations/$country/$destination" params={{country:item.country,destination:item.slug}}><strong>{item.name}</strong><small>{item.countryName}</small></Link>)}{(saved.data?.recommendations ?? []).slice(0,2).map((item) => <span key={item.id}><strong>{item.name}</strong><small>{item.kind} · {item.city}</small></span>)}</div> : <p className="quiet">Save destinations and recommendations to build your personal travel collection.</p>}
      </section>
      <section className="account-panel"><div className="dashboard-panel-heading"><div><div className="eyebrow"><Crown size={14}/> Membership & spending</div><h2>Your account value</h2></div><Link to="/account" search={{tab:'billing'}} className="text-link">Receipts <ArrowUpRight size={14}/></Link></div>
        <p>{data.membership.member ? (data.membership.lifetime ? 'Legacy lifetime membership on record.' : 'Legacy monthly membership on record.') : 'You have free beta access.'}</p>
        <div className="dashboard-spend"><strong>{paid.length}</strong><span>verified membership payments</span></div>
        {Object.entries(totals).map(([currency, amount]) => <p key={currency} className="quiet">Membership payments recorded: {formatMinor(amount, currency)}. This is not your total travel spending.</p>)}
        <Link to="/account" search={{tab:'membership'}} className="text-link">Manage membership <ArrowUpRight size={14}/></Link>
      </section>
    </div>
    <section className="account-panel dashboard-recommendations"><div className="dashboard-panel-heading"><div><div className="eyebrow"><Heart size={14}/> Your travel edit</div><h2>Personalised recommendations</h2></div></div>
      {preferredKinds.length ? <><p className="quiet">Based on the types of stays and experiences in your saved collection.</p><div className="dashboard-recommend-links">{preferredKinds.map((kind) => <Link key={kind} to={kindConfig(kind).path}><strong>{kindConfig(kind).label}</strong><span>Explore more <ArrowUpRight size={13}/></span></Link>)}</div></> : <><p className="quiet">Save a few stays, restaurants or experiences and your travel edit will start reflecting those interests.</p><Link to="/destinations" className="text-link">Discover destinations <ArrowUpRight size={14}/></Link></>}
    </section>
    <section className="dashboard-wallet-promo"><div><div className="eyebrow"><Wallet size={14}/> Secure travel wallet</div><h2>Every confirmation, close at hand.</h2><p>Keep flight references, hotel reservations, tickets, boarding passes and important PDFs in your encrypted personal vault.</p></div><Link to="/account" search={{tab:'wallet'}} className="editor-button">Open travel wallet <ArrowUpRight size={15}/></Link></section>
  </div>;
}

function readProviders(meta: Record<string, unknown>): string[] {
  const list: unknown = meta['providers'];
  const names = Array.isArray(list) ? list.filter((p): p is string => typeof p === 'string') : typeof meta['provider'] === 'string' ? [meta['provider']] : [];
  return names.map((name) => PROVIDER_NAME[name] ?? name);
}

function Profile({ data, email, providers }: { data: AccountData; email: string; providers: string[] }) {
  const queryClient = useQueryClient();
  const save = useServerFn(saveProfile);
  const [name, setName] = useState(data.displayName);
  useEffect(() => setName(data.displayName), [data.displayName]);
  const change = useMutation({ mutationFn: save, onSuccess: () => queryClient.invalidateQueries({ queryKey: ['account'] }) });
  const submit = (event: FormEvent) => { event.preventDefault(); change.mutate({ data: { displayName: name } }); };
  return <div className="account-columns">
    <section className="account-panel" aria-labelledby="details-title"><h2 id="details-title">Personal details</h2>
      <form onSubmit={submit} className="account-form">
        <label htmlFor="display-name">Name</label>
        <input id="display-name" value={name} maxLength={80} autoComplete="name" onChange={(e) => { setName(e.target.value); change.reset(); }} placeholder="How should we call you?"/>
        <button className="editor-button" disabled={change.isPending || name.trim() === data.displayName}>{change.isPending ? 'Saving…' : 'Save name'}</button>
        {change.isSuccess && <p role="status" className="quiet">Saved.</p>}
        {change.isError && <p role="alert" className="editor-error">Your details could not be saved. Please try again.</p>}
      </form>
    </section>
    <section className="account-panel" aria-labelledby="signin-title"><h2 id="signin-title">Sign-in details</h2>
      <dl className="order-lines"><div><dt>Email</dt><dd>{email}</dd></div><div><dt>You sign in with</dt><dd>{providers.length ? providers.join(' and ') : 'Your linked account'}</dd></div></dl>
      <p className="quiet">Elsewhere never holds a password for you. Your email and password are managed in the {providers[0] ?? 'linked'} account you sign in with.</p>
      <button className="editor-button secondary" onClick={() => supabase.auth.signOut().then(() => window.location.assign('/'))}>Sign out</button>
    </section>
  </div>;
}

function usePortal() {
  const portal = useServerFn(openMembershipPortal);
  const [state, setState] = useState<'idle' | 'busy' | 'failed'>('idle');
  const open = async () => { setState('busy'); setState((await openWhenReady(() => portal())) ? 'idle' : 'failed'); };
  return { open, busy: state === 'busy', failed: state === 'failed' };
}

function MembershipPanel({ data }: { data: AccountData }) {
  const m = data.membership;
  const portal = usePortal();
  return <section className="account-panel" aria-labelledby="membership-title"><h2 id="membership-title">Free beta access</h2>
    {m.member ? <>
      <p className="premium-badge"><Crown size={14}/>{m.lifetime ? 'Lifetime member' : 'Monthly member'}</p>
      <p>{m.lifetime ? 'All Elsewhere beta features are free. Your legacy lifetime membership record is retained for billing history.' : m.monthly?.ending ? `Your previous monthly plan was cancelled; its paid period ended ${formatDay(m.monthly.periodEnd)}.` : m.monthly?.status === 'past_due' ? 'Your previous plan had a payment issue. All Elsewhere beta features are free regardless.' : `Your previous monthly plan was scheduled through ${formatDay(m.monthly?.periodEnd ?? null)}.`}</p>
      <div className="member-actions">
        {!m.lifetime && <Link to="/checkout" search={{ plan: 'lifetime' }} className="editor-button">Switch to lifetime</Link>}
        {!m.lifetime && <button className="editor-button secondary" disabled={portal.busy} onClick={portal.open}>{portal.busy ? 'Opening…' : 'Manage or cancel plan'}<ArrowUpRight size={15}/></button>}
      </div>
      {!m.lifetime && <p className="quiet">This opens the payment provider’s secure page to manage or cancel your legacy billing arrangement. Free beta access is unaffected.</p>}
      {portal.failed && <p role="alert" className="editor-error">That page could not be opened. Please try again.</p>}
    </> : <>
      <p>You have free beta access. Published guides and recommendations are free; sign in to save places and organise trips. No subscription or payment is required.</p>
      <div className="member-actions"><Link to="/checkout" search={{ plan: 'monthly' }} className="editor-button">Join monthly · €9.99</Link><Link to="/checkout" search={{ plan: 'lifetime' }} className="editor-button secondary">Lifetime · €49.99</Link></div>
      <p className="quiet"><Link to="/membership" className="text-link">See free beta access</Link></p>
    </>}
  </section>;
}

function Billing({ data }: { data: AccountData }) {
  const portal = usePortal();
  const receipt = useServerFn(getReceipt);
  const [busy, setBusy] = useState('');
  const [failed, setFailed] = useState(false);
  const openReceipt = async (orderId: string) => { setBusy(orderId); setFailed(false); setFailed(!(await openWhenReady(() => receipt({ data: { orderId } })))); setBusy(''); };
  return <div className="account-columns">
    <section className="account-panel" aria-labelledby="methods-title"><h2 id="methods-title">Payment methods</h2>
      <p>Your card and other payment details are kept by Paddle, our payment provider. Elsewhere never sees or stores them.</p>
      {data.hasPaymentAccount ? <button className="editor-button secondary" disabled={portal.busy} onClick={portal.open}>{portal.busy ? 'Opening…' : 'Manage payment methods'}<ArrowUpRight size={15}/></button> : <p className="quiet">A payment method appears here after your first purchase.</p>}
      {portal.failed && <p role="alert" className="editor-error">That page could not be opened. Please try again.</p>}
    </section>
    <section className="account-panel" aria-labelledby="history-title"><h2 id="history-title">Billing history</h2>
      {data.orders.length === 0 ? <p className="quiet">No payments yet. Each membership payment is listed here with its receipt once it is confirmed.</p> : <ul className="order-list">{data.orders.map((order) => <li key={order.id}>
        <div><strong>{order.plan}</strong><small>{formatDay(order.date)}{order.invoiceNumber ? ` · ${order.invoiceNumber}` : ''}</small></div>
        <span className={`status-pill ${order.status}`}>{ORDER_STATUS_LABEL[order.status]}</span>
        <span className="order-amount">{formatMinor(order.total, order.currency)}</span>
        {(order.status === 'paid' || order.status === 'refunded') ? <button className="text-link" disabled={busy !== ''} onClick={() => openReceipt(order.id)} aria-label={`Download receipt for ${order.plan}, ${formatDay(order.date)}`}>{busy === order.id ? 'Opening…' : 'Receipt (PDF)'}</button> : <span/>}
      </li>)}</ul>}
      {failed && <p role="alert" className="editor-error">That receipt could not be opened. Please try again in a moment.</p>}
    </section>
  </div>;
}

function SavedPanel() {
  const saved = useQuery(savedDetailsOptions());
  if (saved.isError) return <div className="empty-state"><h2>Your saved places could not be loaded</h2><button className="light-button" onClick={() => saved.refetch()}>Try again</button></div>;
  if (!saved.data) return <div className="account-panel" role="status" aria-label="Loading your saved places"><span className="skeleton-line wide"/><span className="skeleton-line wide"/></div>;
  const { destinations, recommendations } = saved.data;
  const groups = [{ title: 'Saved accommodation', items: recommendations.filter((r) => r.kind === 'stay'), empty: 'No saved stays yet.' }, { title: 'Saved activities', items: recommendations.filter((r) => r.type === 'activity'), empty: 'No saved activities yet.' }, { title: 'Other saved places', items: recommendations.filter((r) => r.kind !== 'stay' && r.type !== 'activity'), empty: '' }];
  return <div className="account-columns">
    <section className="account-panel" aria-labelledby="saved-destinations"><h2 id="saved-destinations">Saved destinations</h2>
      {destinations.length ? <ul className="saved-list">{destinations.map((d) => <li key={d.id}><Link to="/destinations/$country/$destination" params={{ country: d.country, destination: d.slug }}><strong>{d.name}</strong><small>{d.countryName}</small></Link><SaveButton type="destination" id={d.id} name={d.name}/></li>)}</ul> : <p className="quiet">No saved destinations yet. <Link to="/destinations" className="text-link">Explore destinations</Link></p>}
    </section>
    {groups.filter((g) => g.items.length || g.empty).map((g) => <section key={g.title} className="account-panel" aria-label={g.title}><h2>{g.title}</h2>
      {g.items.length ? <ul className="saved-list">{g.items.map((r) => <li key={r.id}>{r.country && r.destination ? <Link to="/destinations/$country/$destination" params={{ country: r.country, destination: r.destination }} search={{ tab: KIND_TAB[r.kind] }}><strong>{r.name}</strong><small>{kindConfig(r.kind).label} · {r.city}</small></Link> : <span><strong>{r.name}</strong><small>{kindConfig(r.kind).label}</small></span>}<SaveButton type={r.type} id={r.id} name={r.name}/></li>)}</ul> : <p className="quiet">{g.empty}</p>}
    </section>)}
  </div>;
}
