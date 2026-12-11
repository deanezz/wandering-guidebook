import { createFileRoute } from '@tanstack/react-router';
import type { PaddleEnv } from '@/lib/paddle-env';

// Public endpoint: the handler trusts a request only after its payment-provider signature verifies.
export const Route = createFileRoute('/api/public/payments/webhook')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const env: PaddleEnv = new URL(request.url).searchParams.get('env') === 'live' ? 'live' : 'sandbox';
        try {
          const { handlePaymentEvent } = await import('@/lib/payments-webhook.server');
          await handlePaymentEvent(request, env);
          return Response.json({ received: true });
        } catch (e) {
          console.error('Payment webhook error:', e);
          return new Response('Webhook error', { status: 400 });
        }
      },
    },
  },
});
