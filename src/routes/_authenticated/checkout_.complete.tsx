import { createFileRoute, Link } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useEffect, useState } from 'react';
import { CheckCircle2, Clock, XCircle } from 'lucide-react';
import { getOrderStatus } from '@/lib/account.functions';
import { confirmationState, formatDay, formatMinor } from '@/lib/orders';
import { pageMeta } from '@/lib/page-meta';

const WAIT_MS = 90000;
export const Route = createFileRoute('/_authenticated/checkout_/complete')({
  validateSearch: (search): { txn?: string } => (typeof search['txn'] === 'string' && /^txn_[a-z0-9]{1,60}$/.test(search['txn']) ? { txn: search['txn'] } : {}),
  head: () => ({ meta: [...pageMeta('Payment history', 'A record of an earlier Elsewhere membership payment.').meta, { name: 'robots', content: 'noindex' }] }),
  component: Complete,
});

function Complete() {
  const { txn } = Route.useSearch();
  const check = useServerFn(getOrderStatus);
  const [waitedTooLong, setWaitedTooLong] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => { setWaitedTooLong(false); const timer = setTimeout(() => setWaitedTooLong(true), WAIT_MS); return () => clearTimeout(timer); }, [txn, attempt]);
  const status = useQuery({ queryKey: ['order-status', txn ?? ''], queryFn: () => check({ data: { txn } }), enabled: !!txn, refetchInterval: (query) => (confirmationState(query.state.data?.order ?? null) === 'waiting' && !waitedTooLong ? 3000 : false) });
  const order = status.data?.order ?? null;
  const state = confirmationState(order);

  return <main className="page-container order-complete">
    {!txn ? <section aria-label="No payment selected">
      <Clock size={44} className="order-icon waiting"/>
      <div className="eyebrow">Payment history</div><h1>No payment selected.</h1>
      <p>Open Payments &amp; receipts in My Account to review earlier transactions. This page cannot confirm a payment without its reference.</p>
      <Link to="/account" search={{ tab: 'billing' }} className="editor-button">View payments &amp; receipts</Link>
    </section> : state === 'confirmed' && order ? <section aria-label="Historical payment record">
      <CheckCircle2 size={44} className="order-icon"/>
      <div className="eyebrow">Historical payment confirmed</div><h1>Payment recorded.</h1>
      <p>This confirms an earlier membership payment. Elsewhere is now free for everyone; no paid membership is needed to use the app.</p>
      <dl className="order-lines">
        <div><dt>Previous plan</dt><dd>{order.plan}</dd></div>
        {order.invoiceNumber && <div><dt>Order reference</dt><dd>{order.invoiceNumber}</dd></div>}
        <div><dt>Date</dt><dd>{formatDay(order.date)}</dd></div>
        <div><dt>Subtotal</dt><dd>{formatMinor(order.subtotal, order.currency)}</dd></div>
        <div><dt>Taxes</dt><dd>{formatMinor(order.tax, order.currency)}</dd></div>
        <div className="order-total"><dt>Total paid</dt><dd>{formatMinor(order.total, order.currency)}</dd></div>
      </dl>
      <div className="member-actions"><Link to="/stories" className="editor-button">Read free guides</Link><Link to="/account" search={{ tab: 'billing' }} className="editor-button secondary">View receipts</Link></div>
    </section> : state === 'refunded' ? <section aria-label="Historical payment refunded">
      <XCircle size={44} className="order-icon"/>
      <div className="eyebrow">Payment refunded</div><h1>This payment was refunded.</h1>
      <p>Review your payment history in My Account. All Elsewhere guides and travel tools are free.</p>
      <Link to="/account" search={{ tab: 'billing' }} className="editor-button">View payments &amp; receipts</Link>
    </section> : state === 'failed' ? <section aria-label="Historical payment not completed">
      <XCircle size={44} className="order-icon failed"/>
      <div className="eyebrow">Payment not completed</div><h1>That earlier payment didn’t go through.</h1>
      <p>No membership was activated from this transaction. Elsewhere is now free, so there is no need to retry the payment.</p>
      <Link to="/destinations" className="editor-button">Explore free guides</Link>
    </section> : <section aria-label="Waiting for payment confirmation" role="status">
      <Clock size={44} className="order-icon waiting"/>
      <div className="eyebrow">{waitedTooLong ? 'Still waiting' : 'Checking earlier payment'}</div><h1>{waitedTooLong ? 'We haven’t received the confirmation yet.' : 'Checking the payment record…'}</h1>
      <p>{status.isError ? 'The historical order could not be checked just now.' : waitedTooLong ? 'The provider has not confirmed this historical transaction. Check My Account before contacting support.' : 'The payment record is checked against the verified payment notification.'}</p>
      <div className="member-actions">{(waitedTooLong || status.isError) && <button className="editor-button" disabled={status.isFetching} onClick={() => { setAttempt((value) => value + 1); void status.refetch(); }}>Check again</button>}<Link to="/account" search={{ tab: 'billing' }} className="editor-button secondary">Go to my account</Link></div>
    </section>}
  </main>;
}
