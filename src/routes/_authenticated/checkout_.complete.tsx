import { createFileRoute, Link } from '@tanstack/react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useEffect, useState } from 'react';
import { CheckCircle2, Clock, XCircle } from 'lucide-react';
import { getOrderStatus } from '@/lib/account.functions';
import { confirmationState, formatDay, formatMinor } from '@/lib/orders';
import { pageMeta } from '@/lib/page-meta';

const WAIT_MS = 90000;
export const Route = createFileRoute('/_authenticated/checkout_/complete')({
  validateSearch: (search): { txn?: string } => (typeof search['txn'] === 'string' && /^txn_[a-z0-9]{1,60}$/.test(search['txn']) ? { txn: search['txn'] } : {}),
  head: () => ({ meta: [...pageMeta('Order confirmation', 'Your Elsewhere membership order.').meta, { name: 'robots', content: 'noindex' }] }),
  component: Complete,
});

function Complete() {
  const { txn } = Route.useSearch();
  const check = useServerFn(getOrderStatus);
  const queryClient = useQueryClient();
  const [waitedTooLong, setWaitedTooLong] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => { setWaitedTooLong(false); const timer = setTimeout(() => setWaitedTooLong(true), WAIT_MS); return () => clearTimeout(timer); }, [txn, attempt]);
  // The payment is confirmed only when the payment provider's verified notification has been recorded.
  const status = useQuery({ queryKey: ['order-status', txn ?? ''], queryFn: () => check({ data: { txn } }), enabled: !!txn, refetchInterval: (query) => (confirmationState(query.state.data?.order ?? null) === 'waiting' && !waitedTooLong ? 3000 : false) });
  const order = status.data?.order ?? null;
  const state = confirmationState(order);
  useEffect(() => { if (state === 'confirmed') void Promise.all([queryClient.invalidateQueries({ queryKey: ['membership'] }), queryClient.invalidateQueries({ queryKey: ['account'] })]); }, [state, queryClient]);

  return <main className="page-container order-complete">
    {!txn ? <section aria-label="No payment selected">
      <Clock size={44} className="order-icon waiting"/>
      <div className="eyebrow">Your payments</div><h1>No payment selected.</h1>
      <p>Open Payments &amp; receipts in My Account to check your orders. This page cannot confirm a payment without its reference.</p>
      <Link to="/account" search={{ tab: 'billing' }} className="editor-button">View payments &amp; receipts</Link>
    </section> : state === 'confirmed' && order ? <section aria-label="Order confirmation">
      <CheckCircle2 size={44} className="order-icon"/>
      <div className="eyebrow">Payment confirmed</div><h1>Welcome to Premium.</h1>
      <p>Your payment was confirmed and your membership is active. A receipt has been sent by email.</p>
      <dl className="order-lines">
        <div><dt>Plan</dt><dd>{order.plan}</dd></div>
        {order.invoiceNumber && <div><dt>Order reference</dt><dd>{order.invoiceNumber}</dd></div>}
        <div><dt>Date</dt><dd>{formatDay(order.date)}</dd></div>
        <div><dt>Subtotal</dt><dd>{formatMinor(order.subtotal, order.currency)}</dd></div>
        <div><dt>Taxes</dt><dd>{formatMinor(order.tax, order.currency)}</dd></div>
        <div className="order-total"><dt>Total paid</dt><dd>{formatMinor(order.total, order.currency)}</dd></div>
      </dl>
      <div className="member-actions"><Link to="/stories" className="editor-button">Read the guides</Link><Link to="/account" search={{ tab: 'billing' }} className="editor-button secondary">View receipts</Link></div>
    </section> : state === 'refunded' ? <section aria-label="Payment refunded">
      <XCircle size={44} className="order-icon"/>
      <div className="eyebrow">Payment refunded</div><h1>This payment was refunded.</h1>
      <p>Check My Account for your current membership and payment history.</p>
      <Link to="/account" search={{ tab: 'billing' }} className="editor-button">View payments &amp; receipts</Link>
    </section> : state === 'failed' ? <section aria-label="Payment not completed">
      <XCircle size={44} className="order-icon failed"/>
      <div className="eyebrow">Payment not completed</div><h1>That payment didn’t go through.</h1>
      <p>Your membership has not been activated. You can try again with the same or another payment method.</p>
      <div className="member-actions"><Link to="/checkout" className="editor-button">Back to checkout</Link></div>
    </section> : <section aria-label="Waiting for payment confirmation" role="status">
      <Clock size={44} className="order-icon waiting"/>
      <div className="eyebrow">{waitedTooLong ? 'Still waiting' : 'Almost there'}</div><h1>{waitedTooLong ? 'We haven’t received the confirmation yet.' : 'Confirming your payment…'}</h1>
      <p>{status.isError ? 'Your order could not be checked just now.' : waitedTooLong ? 'Your membership starts when our payment provider confirms the payment. We cannot confirm its outcome yet. Check My Account before starting another payment.' : 'This usually takes a few seconds. Please keep this page open.'}</p>
      <div className="member-actions">{(waitedTooLong || status.isError) && <button className="editor-button" disabled={status.isFetching} onClick={() => { setAttempt((value) => value + 1); void status.refetch(); }}>Check again</button>}<Link to="/account" search={{ tab: 'billing' }} className="editor-button secondary">Go to my account</Link></div>
    </section>}
  </main>;
}
