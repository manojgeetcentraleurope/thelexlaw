ALTER TABLE public.lawyers ADD COLUMN IF NOT EXISTS user_id uuid;
CREATE UNIQUE INDEX IF NOT EXISTS lawyers_user_id_key ON public.lawyers(user_id) WHERE user_id IS NOT NULL;

-- Backfill from auth accounts by email
UPDATE public.lawyer_registrations r
SET user_id = u.id
FROM auth.users u
WHERE r.user_id IS NULL AND r.email IS NOT NULL AND lower(u.email) = lower(r.email);

UPDATE public.lawyers l
SET user_id = u.id
FROM auth.users u
WHERE l.user_id IS NULL AND l.email IS NOT NULL AND lower(u.email) = lower(l.email)
  AND NOT EXISTS (SELECT 1 FROM public.lawyers l2 WHERE l2.user_id = u.id);

GRANT SELECT, INSERT, UPDATE ON public.lawyers TO authenticated;
GRANT SELECT ON public.lawyers TO anon;
GRANT ALL ON public.lawyers TO service_role;

DROP POLICY IF EXISTS "Lawyers can view their own record" ON public.lawyers;
CREATE POLICY "Lawyers can view their own record" ON public.lawyers
FOR SELECT TO authenticated
USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Lawyers can update their own record" ON public.lawyers;
CREATE POLICY "Lawyers can update their own record" ON public.lawyers
FOR UPDATE TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

CREATE OR REPLACE FUNCTION public.claim_lawyer_identity()
RETURNS TABLE (registration_id uuid, lawyer_id uuid)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  uid uuid := auth.uid();
  uemail text := lower(coalesce(auth.jwt() ->> 'email', ''));
BEGIN
  IF uid IS NULL OR uemail = '' THEN
    RETURN;
  END IF;

  UPDATE public.lawyer_registrations
  SET user_id = uid
  WHERE user_id IS NULL AND lower(email) = uemail;

  UPDATE public.lawyers
  SET user_id = uid
  WHERE user_id IS NULL AND lower(coalesce(email, '')) = uemail
    AND NOT EXISTS (SELECT 1 FROM public.lawyers l2 WHERE l2.user_id = uid);

  RETURN QUERY
  SELECT
    (SELECT r.id FROM public.lawyer_registrations r WHERE r.user_id = uid ORDER BY r.submitted_at DESC LIMIT 1),
    (SELECT l.id FROM public.lawyers l WHERE l.user_id = uid LIMIT 1);
END;
$$;

REVOKE ALL ON FUNCTION public.claim_lawyer_identity() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.claim_lawyer_identity() TO authenticated;