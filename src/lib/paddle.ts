import { resolveMembershipPrice } from './membership.functions';
import { getPaddleEnvironment, paymentsClientToken, type MembershipPrice } from './paddle-env';

type PaddleJs = {
  Environment: { set: (env: 'sandbox' | 'production') => void };
  Initialize: (options: { token: string }) => void;
  Checkout: { open: (options: Record<string, unknown>) => void };
};
declare global { interface Window { Paddle?: PaddleJs } }

let loading: Promise<PaddleJs> | null = null;
function loadPaddle(): Promise<PaddleJs> {
  loading ??= new Promise<PaddleJs>((resolve, reject) => {
    const token = paymentsClientToken();
    if (!token) { reject(new Error('Payments are not configured')); return; }
    const script = document.createElement('script');
    script.src = 'https://cdn.paddle.com/paddle/v2/paddle.js';
    script.onload = () => {
      const paddle = window.Paddle;
      if (!paddle) { reject(new Error('Checkout failed to load')); return; }
      paddle.Environment.set(getPaddleEnvironment() === 'sandbox' ? 'sandbox' : 'production');
      paddle.Initialize({ token });
      resolve(paddle);
    };
    script.onerror = () => { loading = null; reject(new Error('Checkout failed to load')); };
    document.head.appendChild(script);
  });
  return loading;
}

export async function openMembershipCheckout(options: { priceId: MembershipPrice; userId: string; email?: string | undefined }) {
  const [paddle, paddlePriceId] = await Promise.all([loadPaddle(), resolveMembershipPrice({ data: { priceId: options.priceId } })]);
  paddle.Checkout.open({
    items: [{ priceId: paddlePriceId, quantity: 1 }],
    ...(options.email ? { customer: { email: options.email } } : {}),
    customData: { userId: options.userId },
    settings: { displayMode: 'overlay', successUrl: `${window.location.origin}/membership?joined=1`, allowLogout: false, variant: 'one-page' },
  });
}
