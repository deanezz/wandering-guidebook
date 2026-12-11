import { resolveMembershipPrice } from './membership.functions';
import { getPaddleEnvironment, paymentsClientToken, type MembershipPrice } from './paddle-env';

type Totals = { subtotal?: number; tax?: number; total?: number; discount?: number };
// What the payment form reports while it is open: real figures for this buyer, including tax.
export type CheckoutEvent = { name?: string; data?: { transaction_id?: string; currency_code?: string; totals?: Totals; recurring_totals?: Totals | null } };
type PaddleJs = {
  Environment: { set: (env: 'sandbox' | 'production') => void };
  Initialize: (options: { token: string; eventCallback: (event: CheckoutEvent) => void }) => void;
  Checkout: { open: (options: Record<string, unknown>) => void; close: () => void };
};
declare global { interface Window { Paddle?: PaddleJs } }

let listener: ((event: CheckoutEvent) => void) | null = null;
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
      paddle.Initialize({ token, eventCallback: (event) => listener?.(event) });
      resolve(paddle);
    };
    script.onerror = () => { loading = null; reject(new Error('Checkout failed to load')); };
    document.head.appendChild(script);
  });
  return loading;
}

// Shows the secure payment form inside the element with the given class. The form is served by the payment
// provider, so card details never touch this site. Returns a function that closes it.
export async function mountMembershipCheckout(options: { priceId: MembershipPrice; userId: string; email?: string | undefined; frameClass: string; onEvent: (event: CheckoutEvent) => void }): Promise<() => void> {
  const [paddle, paddlePriceId] = await Promise.all([loadPaddle(), resolveMembershipPrice({ data: { priceId: options.priceId } })]);
  listener = options.onEvent;
  paddle.Checkout.open({
    items: [{ priceId: paddlePriceId, quantity: 1 }],
    ...(options.email ? { customer: { email: options.email } } : {}),
    customData: { userId: options.userId },
    settings: {
      displayMode: 'inline', frameTarget: options.frameClass, frameInitialHeight: 450,
      frameStyle: 'width: 100%; min-width: 286px; background-color: transparent; border: none;',
      successUrl: `${window.location.origin}/checkout/complete`, allowLogout: false, variant: 'one-page', showAddDiscounts: true, theme: 'light',
    },
  });
  return () => { if (listener === options.onEvent) listener = null; try { paddle.Checkout.close(); } catch { /* already closed */ } };
}
