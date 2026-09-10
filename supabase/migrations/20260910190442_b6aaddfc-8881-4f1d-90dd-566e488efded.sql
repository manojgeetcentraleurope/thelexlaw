CREATE OR REPLACE FUNCTION public.block_duplicate_premium_payment()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  renewal_window_days int := 7;
  l record;
BEGIN
  IF coalesce(NEW.product_slug, '') NOT LIKE 'lawyer_premium%'
     AND coalesce(NEW.product_type, '') NOT LIKE 'lawyer_premium%' THEN
    RETURN NEW;
  END IF;

  IF NEW.lawyer_id IS NULL THEN
    RETURN NEW;
  END IF;

  SELECT is_premium, premium_end_date INTO l
  FROM public.lawyers WHERE id = NEW.lawyer_id;

  IF FOUND
     AND coalesce(l.is_premium, false)
     AND l.premium_end_date IS NOT NULL
     AND l.premium_end_date > (CURRENT_DATE + renewal_window_days) THEN
    RAISE EXCEPTION 'Premium already active until % — renewal opens % days before expiry.',
      to_char(l.premium_end_date, 'DD Mon YYYY'), renewal_window_days
      USING ERRCODE = '23514';
  END IF;

  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.block_duplicate_premium_payment() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_payments_block_duplicate_premium ON public.payments;
CREATE TRIGGER trg_payments_block_duplicate_premium
BEFORE INSERT ON public.payments
FOR EACH ROW EXECUTE FUNCTION public.block_duplicate_premium_payment();