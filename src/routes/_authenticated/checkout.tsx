import { createFileRoute, redirect } from '@tanstack/react-router';
import { pageMeta } from '@/lib/page-meta';

// Membership checkout is retired for the free beta. Legacy billing remains available
// from My Account so existing subscribers can review or cancel their old plan.
export const Route = createFileRoute('/_authenticated/checkout')({
  beforeLoad: () => { throw redirect({ to: '/membership' }); },
  head: () => ({ meta: [...pageMeta('Membership is free', 'All published Elsewhere guides are free during the beta.').meta, { name: 'robots', content: 'noindex' }] }),
  component: () => null,
});
