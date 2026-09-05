ALTER TABLE public.payments
  ADD CONSTRAINT payments_upi_utr_format CHECK (
    upi_utr IS NULL
    OR upi_utr ~ '^[0-9]{12}$'
    OR upi_utr ~ '^[A-Z0-9]{16,22}$'
  ) NOT VALID;