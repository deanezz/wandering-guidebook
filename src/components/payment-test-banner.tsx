import { getPaddleEnvironment } from '@/lib/paddle-env';
export function PaymentTestModeBanner() {
  if (getPaddleEnvironment() !== 'sandbox') return null;
  return <div className="test-banner">All payments made in the preview are in test mode. <a href="https://docs.lovable.dev/features/payments#test-and-live-environments" target="_blank" rel="noopener noreferrer">Read more</a></div>;
}
