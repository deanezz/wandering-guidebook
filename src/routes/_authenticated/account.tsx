import { createFileRoute, Link } from '@tanstack/react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useEffect, useState, type FormEvent } from 'react';
import { ArrowUpRight, Crown, UserRound } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useSession } from '@/hooks/use-session';
import { getAccount, getReceipt, saveProfile } from '@/lib/account.functions';
import { openMembershipPortal } from '@/lib/membership.functions';
import { ORDER_STATUS_LABEL, formatDay, formatMinor } from '@/lib/orders';
import { savedDetailsOptions } from '@/lib/post-queries';
import { KIND_TAB, kindConfig } from '@/lib/picks';
import { SaveButton } from '@/components/save-button';
import { pageMeta } from '@/lib/page-meta';

const TABS = [{ key: 'profile', label: 'Personal details' }, { key: 'membership', label: 'Membership' }, { key: 'billing', label: 'Payments & receipts' }, { key: 'bookings', label: 'Travel bookings' }, { key: 'saved', label: 'Saved' }] as const;
type TabKey = (typeof TABS)[number]['key'];
const BOOKING_STATUSES = ['Pending', 'Confirmed', 'Cancelled', 'Refunded', 'Failed'];
const PROVIDER_NAME: Record<string, string> = { google: 'Google', lovable: 'Lovable' };

export const Route = createFileRoute('/_authenticated/account')({
  validateSearch: (search): { tab?: TabKey } => { const tab = TABS.find((t) => t.key === search['tab'])?.key; return tab && tab !== 'profile' ? { tab } : {}; },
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
  const { tab = 'profile' } = Route.useSearch();
  const { user } = useSession();
  const load = useServerFn(getAccount);
  const account = useQuery({ queryKey: ['account', user?.id ?? ''], queryFn: () => load(), enabled: !!user });
  const data = account.data;
  return <main className="page-container account">
    <section className="collection-intro"><div className="eyebrow"><UserRound size={14}/>My account</div><h1>{data?.displayName ? `Hello, ${data.displayName}.` : 'Your account'}</h1><p>Your details, membership, receipts and saved places. Only you can see this page.</p></section>
    <nav className="account-tabs" aria-label="Account sections">{TABS.map((t) => <Link key={t.key} to="/account" search={t.key === 'profile' ? {} : { tab: t.key }} activeProps={{ className: '' }} aria-current={t.key === tab ? 'page' : undefined} className={t.key === tab ? 'is-current' : ''}>{t.label}</Link>)}</nav>
    {account.isError ? <div className="empty-state"><h2>Your account could not be loaded</h2><p>Please check your connection and try again.</p><button className="light-button" onClick={() => account.refetch()}>Try again</button></div>
      : !data || !user ? <div className="account-panel" role="status" aria-label="Loading your account"><span className="skeleton-line wide"/><span className="skeleton-line wide"/><span className="skeleton-line"/></div>
      : tab === 'profile' ? <Profile data={data} email={user.email ?? ''} providers={readProviders(user.app_metadata)}/>
      : tab === 'membership' ? <MembershipPanel data={data}/>
      : tab === 'billing' ? <Billing data={data}/>
      : tab === 'bookings' ? <Bookings/>
      : <SavedPanel/>}
  </main>;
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
  return <section className="account-panel" aria-labelledby="membership-title"><h2 id="membership-title">Premium membership</h2>
    {m.member ? <>
      <p className="premium-badge"><Crown size={14}/>{m.lifetime ? 'Lifetime member' : 'Monthly member'}</p>
      <p>{m.lifetime ? 'Every complete guide is unlocked, for good. There is nothing to renew.' : m.monthly?.ending ? `Your monthly plan has been cancelled. You keep access until ${formatDay(m.monthly.periodEnd)}.` : m.monthly?.status === 'past_due' ? 'Your last payment didn’t go through. Please update your payment method to keep your access.' : `Your monthly plan renews on ${formatDay(m.monthly?.periodEnd ?? null)}.`}</p>
      <div className="member-actions">
        {!m.lifetime && <Link to="/checkout" search={{ plan: 'lifetime' }} className="editor-button">Switch to lifetime</Link>}
        {!m.lifetime && <button className="editor-button secondary" disabled={portal.busy} onClick={portal.open}>{portal.busy ? 'Opening…' : 'Manage or cancel plan'}<ArrowUpRight size={15}/></button>}
      </div>
      {!m.lifetime && <p className="quiet">Cancelling opens our payment provider’s secure page in a new tab. You keep access until the end of the paid month.</p>}
      {portal.failed && <p role="alert" className="editor-error">That page could not be opened. Please try again.</p>}
    </> : <>
      <p>You are on the free level. Premium unlocks the complete guides, verified deals and the price comparison.</p>
      <div className="member-actions"><Link to="/checkout" search={{ plan: 'monthly' }} className="editor-button">Join monthly · €9.99</Link><Link to="/checkout" search={{ plan: 'lifetime' }} className="editor-button secondary">Lifetime · €49.99</Link></div>
      <p className="quiet"><Link to="/membership" className="text-link">Compare Free and Premium</Link></p>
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

function Bookings() {
  return <section className="account-panel" aria-labelledby="bookings-title"><h2 id="bookings-title">Travel bookings</h2>
    <p>You have no travel bookings. Flights, stays and experiences can’t be booked through Elsewhere yet — our links take you to the provider, who confirms and manages your booking.</p>
    <p className="quiet">When booking opens here, each booking will be listed with its status:</p>
    <ul className="status-legend">{BOOKING_STATUSES.map((s) => <li key={s} className={`status-pill ${s.toLowerCase()}`}>{s}</li>)}</ul>
    <div className="member-actions"><Link to="/flights" className="editor-button secondary">Find flights</Link><Link to="/stays" className="editor-button secondary">Browse stays</Link></div>
  </section>;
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
