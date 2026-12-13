import { createFileRoute, Link } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useEffect, useState } from 'react';
import { Lock, ShieldCheck } from 'lucide-react';
import { useSession } from '@/hooks/use-session';
import { getMembership } from '@/lib/membership.functions';
import { mountMembershipCheckout, type CheckoutEvent } from '@/lib/paddle';
import { PLANS, PLAN_KEYS, REFUND_TERMS, formatMoney, readPlan, type PlanKey } from '@/lib/orders';
import { pageMeta } from '@/lib/page-meta';

export const Route = createFileRoute('/_authenticated/checkout')({
  validateSearch: (search): { plan?: PlanKey } => { const plan = readPlan(search['plan']); return plan ? { plan } : {}; },
  head: () => ({ meta: [...pageMeta('Checkout', 'Secure checkout for Elsewhere Premium membership.').meta, { name: 'robots', content: 'noindex' }] }),
  component: Checkout,
});

type Figures = { currency: string; subtotal: number; tax: number; discount: number; total: number; renewal: number | null };
function readFigures(event: CheckoutEvent): Figures | null {
  const { totals, currency_code: currency, recurring_totals: recurring } = event.data ?? {};
  if (!currency || typeof totals?.total !== 'number') return null;
  return { currency, subtotal: totals.subtotal ?? totals.total, tax: totals.tax ?? 0, discount: totals.discount ?? 0, total: totals.total, renewal: typeof recurring?.total === 'number' ? recurring.total : null };
}

function Checkout() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { user, ready } = useSession();
  const load = useServerFn(getMembership);
  const membership = useQuery({ queryKey: ['membership', user?.id ?? ''], queryFn: () => load(), enabled: ready && !!user });
  const m = membership.data;
  // A monthly member can only move up to lifetime; a lifetime member has nothing left to buy.
  const choices = PLAN_KEYS.filter((key) => !(m?.member && key === 'monthly'));
  const plan: PlanKey = search.plan && choices.includes(search.plan) ? search.plan : m?.member ? 'lifetime' : (search.plan ?? 'monthly');
  const chosen = PLANS[plan];
  const [figures, setFigures] = useState<Figures | null>(null);
  const [problem, setProblem] = useState('');
  const canPay = !!user && !!m && !m.lifetime;
  const userId = user?.id ?? '';
  const email = user?.email;

  useEffect(() => {
    if (!canPay || !userId) return;
    let closed = false;
    let close: (() => void) | null = null;
    setFigures(null); setProblem('');
    const onEvent = (event: CheckoutEvent) => {
      if (closed) return;
      const next = readFigures(event);
      if (next) setFigures(next);
      if (event.name === 'checkout.payment.failed') setProblem('The payment provider reported that this attempt failed. Check Payments & receipts in My Account before trying again.');
      if (event.name === 'checkout.payment.initiated') setProblem('');
      if (event.name === 'checkout.error') setProblem('The payment form ran into a problem. Please reload the page and try again.');
      if (event.name === 'checkout.completed') { const txn = event.data?.transaction_id; void navigate({ to: '/checkout/complete', search: txn ? { txn } : {} }); }
    };
    mountMembershipCheckout({ priceId: PLANS[plan].priceId, userId, email, frameClass: 'checkout-frame', onEvent })
      .then((stop) => { if (closed) stop(); else close = stop; })
      .catch(() => { if (!closed) setProblem('The payment form could not be loaded. Please check your connection and reload the page.'); });
    return () => { closed = true; close?.(); };
  }, [canPay, userId, email, plan, navigate]);

  return <main className="page-container checkout">
    <header className="checkout-head"><div className="eyebrow"><Lock size={14}/>Secure checkout</div><h1>Complete your membership</h1></header>
    {membership.isError && <p role="alert" className="editor-error">Your membership could not be checked. Please reload the page.</p>}
    {m?.lifetime ? <div className="empty-state"><h2>You already have lifetime Premium</h2><p>Every complete guide is unlocked for good — there is nothing more to buy.</p><Link to="/account" className="light-button">Go to my account</Link></div> : <div className="checkout-grid">
      <section className="checkout-summary" aria-label="Order summary">
        <h2>Order summary</h2>
        {choices.length > 1 && <fieldset className="plan-choice"><legend>Choose your plan</legend>{choices.map((key) => <label key={key} className={key === plan ? 'is-chosen' : ''}><input type="radio" name="plan" checked={key === plan} onChange={() => navigate({ to: '.', search: { plan: key }, replace: true })}/><span><strong>{PLANS[key].name}</strong><small>{PLANS[key].listPrice} {PLANS[key].cadence}</small></span></label>)}</fieldset>}
        <dl className="order-lines" aria-live="polite">
          <div><dt>{chosen.name}</dt><dd>{figures ? formatMoney(figures.subtotal, figures.currency) : <span className="skeleton-line"/>}</dd></div>
          {figures && figures.discount > 0 && <div><dt>Discount</dt><dd>−{formatMoney(figures.discount, figures.currency)}</dd></div>}
          <div><dt>Taxes</dt><dd>{figures ? formatMoney(figures.tax, figures.currency) : <span className="skeleton-line"/>}</dd></div>
          <div className="order-total"><dt>Total due today</dt><dd>{figures ? formatMoney(figures.total, figures.currency) : <span className="skeleton-line"/>}</dd></div>
        </dl>
        {!figures && !problem && <p className="quiet">Working out the exact price and taxes for your country…</p>}
        {figures && plan === 'monthly' && figures.renewal !== null && <p className="quiet">Then {formatMoney(figures.renewal, figures.currency)} a month, taxes included, until you cancel.</p>}
        <h3>Before you pay</h3>
        <ul className="checkout-terms">{chosen.terms.map((term) => <li key={term}>{term}</li>)}{m?.member && plan === 'lifetime' && <li>You are switching from the monthly plan to lifetime access.</li>}<li>Membership is a digital product: it unlocks the Premium guides on Elsewhere. It is not a flight, hotel or activity booking.</li>{REFUND_TERMS && <li>{REFUND_TERMS}</li>}</ul>
        <p className="checkout-safe"><ShieldCheck size={16}/>Payment is handled by Paddle, our payment provider. Your card details go straight to them and are never stored by Elsewhere.</p>
        <p className="quiet">Signed in as {user?.email ?? '…'}. Your receipt is sent to the email you enter in the payment form.</p>
      </section>
      <section className="checkout-pay" aria-label="Payment">
        <h2>Payment</h2>
        <p className="quiet">Only the payment methods available for your country and device are shown. Add a discount code in the form if you have one.</p>
        {problem && <p role="alert" className="editor-error">{problem}</p>}
        {!canPay && !membership.isError && <div className="checkout-loading" role="status">Loading the secure payment form…</div>}
        <div className="checkout-frame"/>
      </section>
    </div>}
  </main>;
}
