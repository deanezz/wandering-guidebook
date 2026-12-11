import { createFileRoute, Link } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useState } from 'react';
import { Check, Crown } from 'lucide-react';
import { FREE_BENEFITS, PREMIUM_BENEFITS } from '@/components/access-levels';
import { supabase } from '@/integrations/supabase/client';
import { useSession } from '@/hooks/use-session';
import { getMembership, openMembershipPortal } from '@/lib/membership.functions';
import { openMembershipCheckout } from '@/lib/paddle';
import type { MembershipPrice } from '@/lib/paddle-env';
import { pageMeta } from '@/lib/page-meta';

export const Route = createFileRoute('/membership')({
  validateSearch: (search): { joined?: 1 } => (search['joined'] === 1 || search['joined'] === '1' ? { joined: 1 } : {}),
  head: () => pageMeta('Membership', 'Explore Elsewhere for free, or go Premium for complete destination guides, verified deals and the price comparison.'),
  component: Membership,
});

const formatDate = (value: string | null) => (value ? new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '');

function Membership() {
  const { joined } = Route.useSearch();
  const { user, ready } = useSession();
  const load = useServerFn(getMembership);
  const portal = useServerFn(openMembershipPortal);
  const [busy, setBusy] = useState<MembershipPrice | 'portal' | null>(null);
  const [error, setError] = useState('');
  const membership = useQuery({
    queryKey: ['membership', user?.id ?? ''], queryFn: () => load(), enabled: ready && !!user,
    // After checkout, keep checking until the payment confirmation has arrived.
    refetchInterval: (query) => (joined && !query.state.data?.member ? 3000 : false),
  });
  const m = membership.data;

  async function join(priceId: MembershipPrice) {
    if (!user) return;
    setError(''); setBusy(priceId);
    try { await openMembershipCheckout({ priceId, userId: user.id, email: user.email }); }
    catch { setError('Checkout could not be opened. Please try again.'); }
    finally { setBusy(null); }
  }
  async function manage() {
    setError(''); setBusy('portal');
    try { const { url } = await portal(); if (url) window.open(url, '_blank', 'noopener'); else setError('Your membership page could not be opened. Please try again.'); }
    catch { setError('Your membership page could not be opened. Please try again.'); }
    finally { setBusy(null); }
  }
  const action = (priceId: MembershipPrice, label: string) => !ready || (user && membership.isPending)
    ? <button className="editor-button" disabled>Just a moment…</button>
    : user
      ? <button className="editor-button" disabled={busy !== null} onClick={() => join(priceId)}>{busy === priceId ? 'Opening checkout…' : label}</button>
      : <Link to="/auth" search={{ next: 'membership' }} className="editor-button">Sign in to join</Link>;

  return <main className="page-container membership">
    <div className="article-title"><div className="eyebrow">Membership</div><h1>Join the club.</h1><p>Explore for free, or go Premium for the complete guides: stays, transport, tickets, nightlife, itineraries, budgets and insider tips from every trip.</p></div>
    {joined && !m?.member && <p role="status" className="editor-success">Thank you! Your membership is being activated — this takes a few seconds.</p>}
    {error && <p role="alert" className="editor-error">{error}</p>}
    {m?.member && <section className="member-status" aria-label="Your membership">
      <div className="eyebrow">Your membership</div>
      <h2>{m.lifetime ? 'You’re a lifetime Premium member.' : 'You’re a Premium member.'}</h2>
      <p>{m.lifetime ? 'Every complete guide is unlocked, for good.' : m.monthly?.ending ? `Your monthly plan has been cancelled. You keep access until ${formatDate(m.monthly.periodEnd)}.` : m.monthly?.status === 'past_due' ? 'Your last payment didn’t go through. Please update your payment details to keep your access.' : `Your monthly plan renews on ${formatDate(m.monthly?.periodEnd ?? null)}.`}</p>
      <div className="member-actions"><Link to="/stories" className="editor-button">Read stories & guides</Link><Link to="/compare" className="editor-button secondary">Compare prices</Link><button className="editor-button secondary" disabled={busy !== null} onClick={manage}>{busy === 'portal' ? 'Opening…' : m.lifetime ? 'View receipts' : 'Manage or cancel membership'}</button></div>
    </section>}
    <section className="plans" aria-label="Membership plans">
      {!m?.member && <article className="plan-card"><div className="eyebrow">Free</div><h2>€0 <span>no account needed</span></h2><ul>{FREE_BENEFITS.map((b) => <li key={b}><Check size={15}/>{b}</li>)}</ul><Link to="/destinations" className="ghost-button">Start exploring</Link></article>}
      {!m?.member && <article className="plan-card"><div className="premium-badge"><Crown size={14}/>Premium · Monthly</div><h2>€9.99 <span>a month</span></h2><ul>{PREMIUM_BENEFITS.map((b) => <li key={b}><Check size={15}/>{b}</li>)}<li><Check size={15}/>Cancel any time; keep access to the end of the paid month</li></ul>{action('membership_monthly', 'Join monthly')}</article>}
      {!m?.lifetime && <article className="plan-card featured"><div className="premium-badge"><Crown size={14}/>Premium · Lifetime</div><h2>€49.99 <span>once</span></h2><ul><li><Check size={15}/>Everything in Premium, for good</li><li><Check size={15}/>One payment, nothing to renew</li><li><Check size={15}/>Every future guide and update included</li>{m?.member && <li><Check size={15}/>Your monthly plan stops automatically</li>}</ul>{action('membership_lifetime', m?.member ? 'Switch to lifetime' : 'Get lifetime access')}</article>}
    </section>
    {ready && user && <p className="member-account">Signed in as {user.email}. <button className="text-link" onClick={() => supabase.auth.signOut()}>Sign out</button></p>}
  </main>;
}
