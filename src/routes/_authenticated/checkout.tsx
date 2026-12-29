import { createFileRoute, Link } from '@tanstack/react-router';
import { pageMeta } from '@/lib/page-meta';

export const Route = createFileRoute('/_authenticated/checkout')({
  validateSearch: () => ({}),
  head: () => ({ meta: [...pageMeta('Free access', 'All Elsewhere guides and travel tools are free.').meta, { name: 'robots', content: 'noindex' }] }),
  component: Checkout,
});

function Checkout() {
  return <main className="page-container checkout">
    <header className="checkout-head">
      <div className="eyebrow">Free access</div>
      <h1>Everything is open.</h1>
      <p>Elsewhere no longer sells memberships. All published destination guides and public recommendations are free to explore, and an account lets you save places and organise trips.</p>
    </header>
    <section className="empty-state" aria-label="Membership checkout unavailable">
      <h2>No payment is needed.</h2>
      <p>There is no membership checkout or subscription to purchase. Existing payment history and legacy billing details remain available in your account.</p>
      <div className="member-actions">
        <Link to="/destinations" className="editor-button">Explore destinations</Link>
        <Link to="/stories" className="editor-button secondary">Read free guides</Link>
        <Link to="/account" search={{ tab: 'billing' }} className="editor-button secondary">View payment history</Link>
      </div>
    </section>
  </main>;
}
