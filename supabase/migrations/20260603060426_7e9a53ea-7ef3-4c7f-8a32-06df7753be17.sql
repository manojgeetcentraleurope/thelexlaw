ALTER TABLE public.lawyer_registrations
  ADD COLUMN IF NOT EXISTS user_id uuid;

CREATE INDEX IF NOT EXISTS idx_lawyer_registrations_user_id
  ON public.lawyer_registrations(user_id);

CREATE INDEX IF NOT EXISTS idx_lawyer_registrations_email_lower
  ON public.lawyer_registrations(lower(email));

-- Allow an authenticated lawyer to read their own registration row (by linked user_id or matching email)
DROP POLICY IF EXISTS "Lawyers can view their own registration" ON public.lawyer_registrations;
CREATE POLICY "Lawyers can view their own registration"
  ON public.lawyer_registrations
  FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid()
    OR lower(email) = lower((auth.jwt() ->> 'email'))
  );

GRANT SELECT ON public.lawyer_registrations TO authenticated;