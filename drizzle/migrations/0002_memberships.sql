CREATE TABLE public.subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  paddle_subscription_id text NOT NULL UNIQUE,
  paddle_customer_id text NOT NULL,
  product_id text NOT NULL,
  price_id text NOT NULL,
  status text NOT NULL DEFAULT 'active',
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean NOT NULL DEFAULT false,
  environment text NOT NULL DEFAULT 'sandbox' CHECK (environment IN ('sandbox','live')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX subscriptions_user_env ON public.subscriptions(user_id, environment, created_at DESC);
GRANT SELECT ON public.subscriptions TO authenticated;
GRANT ALL ON public.subscriptions TO service_role;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members read own subscription" ON public.subscriptions FOR SELECT TO authenticated USING (user_id = (select auth.uid()));

CREATE TABLE public.lifetime_memberships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  paddle_transaction_id text NOT NULL UNIQUE,
  paddle_customer_id text NOT NULL DEFAULT '',
  environment text NOT NULL CHECK (environment IN ('sandbox','live')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX lifetime_memberships_user_env ON public.lifetime_memberships(user_id, environment);
GRANT SELECT ON public.lifetime_memberships TO authenticated;
GRANT ALL ON public.lifetime_memberships TO service_role;
ALTER TABLE public.lifetime_memberships ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members read own lifetime membership" ON public.lifetime_memberships FOR SELECT TO authenticated USING (user_id = (select auth.uid()));