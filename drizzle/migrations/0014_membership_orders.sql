CREATE TABLE public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  kind text NOT NULL DEFAULT 'membership' CHECK (kind IN ('membership')),
  plan text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','paid','failed','refunded','cancelled')),
  currency text NOT NULL DEFAULT '',
  subtotal_minor bigint,
  tax_minor bigint,
  discount_minor bigint,
  total_minor bigint,
  invoice_number text NOT NULL DEFAULT '',
  paddle_transaction_id text NOT NULL UNIQUE,
  paddle_customer_id text NOT NULL DEFAULT '',
  environment text NOT NULL,
  paid_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX orders_user_created_idx ON public.orders (user_id, created_at DESC);
GRANT SELECT ON public.orders TO authenticated;
GRANT ALL ON public.orders TO service_role;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own orders" ON public.orders FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));
CREATE TRIGGER orders_set_updated_at BEFORE UPDATE ON public.orders FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();