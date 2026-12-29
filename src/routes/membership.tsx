import { createFileRoute, Link } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { supabase } from '@/integrations/supabase/client';
import { useSession } from '@/hooks/use-session';
import { getMembership } from '@/lib/membership.functions';
import { pageMeta } from '@/lib/page-meta';

export const Route = createFileRoute('/membership')({
  validateSearch: (search): { joined?: 1 } => (search['joined'] === 1 || search['joined'] === '1' ? { joined: 1 } : {}),
  head: () => pageMeta('Membership', 'Explore all Elsewhere destination guides, live flights and price comparisons for free.'),
  component: Membership,
});
const formatDate = (value: string | null) => (value ? new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '');
function Membership() {
  const { joined } = Route.useSearch();
  const { user, ready } = useSession();
  const load = useServerFn(getMembership);
  const membership = useQuery({
    queryKey: ['membership', user?.id ?? ''], queryFn: () => load(), enabled: ready && !!user,
    refetchInterval: (query) => (joined && !query.state.data?.member ? 3000 : false),
  });
  const m = membership.data;
  return <main className="page-container membership">
    <div className="article-title"><div className="eyebrow">Elsewhere access</div><h1>Everything is open.</h1><p>All published destination guides are free to read. During the beta, signed-in travellers can also access the full published recommendation lists, flight searches and price comparisons. No paid membership is required.</p></div>
    {joined && !m?.member && <p role="status" className="editor-success">Your payment confirmation is still being checked. Your access to Elsewhere does not depend on it.</p>}
    {m?.member && <section className="member-status" aria-label="Legacy membership and billing">
      <div className="eyebrow">Existing membership</div>
      <h2>{m.lifetime ? 'Lifetime membership on record' : 'Monthly membership on record'}</h2>
      <p>Elsewhere features are now free for everyone. Your existing payment history and membership records remain available; membership is no longer required to read guides or use travel tools.</p>
      <div className="member-actions"><Link to="/stories" className="editor-button">Read free guides</Link><Link to="/account" search={{ tab: m.lifetime ? 'billing' : 'membership' }} className="editor-button secondary">{m.lifetime ? 'View receipts' : 'Manage or cancel billing'}</Link></div>
      {m.monthly?.periodEnd && <p>Your current billing period ends {formatDate(m.monthly.periodEnd)}.</p>}
    </section>}
    <section className="plans" aria-label="Free access">
      <article className="plan-card featured"><div className="eyebrow">Free access</div><h2>€0 <span>for everyone</span></h2><ul><li>All published destination guides</li><li>Full published stays, restaurants and activities (free account)</li><li>Live flight search and price comparison</li><li>Save places and plan trips with a free account</li></ul><Link to="/destinations" className="editor-button">Explore destinations</Link></article>
    </section>
    {ready && user && <p className="member-account">Signed in as {user.email}. <Link to="/account" className="text-link">My account</Link> <button className="text-link" onClick={() => supabase.auth.signOut()}>Sign out</button></p>}
  </main>;
}
