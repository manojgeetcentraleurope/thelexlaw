-- ============ PRODUCTS CATALOG ============
CREATE TABLE public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  description text,
  amount_paise integer NOT NULL CHECK (amount_paise > 0),
  product_type text NOT NULL CHECK (product_type IN ('lawyer_premium_monthly','lawyer_premium_yearly','document','consultation')),
  duration_days integer,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Products are viewable by everyone"
  ON public.products FOR SELECT USING (is_active = true OR has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins manage products"
  ON public.products FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER trg_products_updated
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Seed initial catalog
INSERT INTO public.products (slug, name, description, amount_paise, product_type, duration_days) VALUES
  ('lawyer_premium_monthly', 'Lawyer Premium — Monthly', 'Priority listing, AI referrals, leads dashboard', 99900, 'lawyer_premium_monthly', 30),
  ('lawyer_premium_yearly',  'Lawyer Premium — Yearly',  'Save 17% — full year access',                    999900, 'lawyer_premium_yearly', 365),
  ('doc_cheque_bounce',      'Cheque Bounce Notice',     'Legally vetted Section 138 notice',              19900,  'document', NULL),
  ('doc_rti',                'RTI Application',          'Ready-to-file Right to Information request',     9900,   'document', NULL),
  ('doc_legal_notice',       'General Legal Notice',     'Customised notice draft',                        29900,  'document', NULL),
  ('doc_rental_agreement',   'Rental Agreement',         '11-month lease, India-compliant',                49900,  'document', NULL);

-- ============ PAYMENTS ============
CREATE TABLE public.payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_slug text NOT NULL REFERENCES public.products(slug),
  product_type text NOT NULL,
  amount_paise integer NOT NULL CHECK (amount_paise > 0),
  currency text NOT NULL DEFAULT 'INR',

  method text NOT NULL CHECK (method IN ('upi','razorpay')),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','submitted','verified','failed','refunded','cancelled')),

  -- UPI
  upi_vpa text,
  upi_utr text,

  -- Razorpay
  razorpay_order_id text,
  razorpay_payment_id text,
  razorpay_signature text,

  -- Payer
  payer_email text,
  payer_phone text,
  payer_name text,
  user_id uuid,
  lawyer_id uuid REFERENCES public.lawyers(id) ON DELETE SET NULL,

  -- Admin
  verified_by uuid,
  verified_at timestamptz,
  notes text,

  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_payments_status ON public.payments(status);
CREATE INDEX idx_payments_lawyer ON public.payments(lawyer_id);
CREATE INDEX idx_payments_created ON public.payments(created_at DESC);

ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

-- Anyone (incl anon) can create a pending payment intent
CREATE POLICY "Anyone can create pending payment"
  ON public.payments FOR INSERT
  WITH CHECK (status = 'pending');

-- Anyone can read their payment by id (we return id from create; treat as a claim token)
-- Admins see all
CREATE POLICY "Admins view all payments"
  ON public.payments FOR SELECT
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Owner can view own payment by user_id"
  ON public.payments FOR SELECT
  USING (auth.uid() IS NOT NULL AND auth.uid() = user_id);

-- Allow updating a pending payment to submitted (for UTR submission). No status downgrades.
CREATE POLICY "Anyone can submit UTR on pending payment"
  ON public.payments FOR UPDATE
  USING (status = 'pending')
  WITH CHECK (status IN ('pending','submitted','cancelled'));

CREATE POLICY "Admins manage payments"
  ON public.payments FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER trg_payments_updated
  BEFORE UPDATE ON public.payments
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();