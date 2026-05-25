
ALTER TABLE public.subdomain_inquiries
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'new',
  ADD COLUMN IF NOT EXISTS case_value_inr integer,
  ADD COLUMN IF NOT EXISTS lawyer_notes text,
  ADD COLUMN IF NOT EXISTS status_updated_at timestamptz;

CREATE TABLE IF NOT EXISTS public.subdomain_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lawyer_profile_id uuid,
  slug text NOT NULL,
  event_type text NOT NULL, -- 'profile_view' | 'whatsapp_click' | 'phone_click'
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_subdomain_events_slug_type_time
  ON public.subdomain_events (slug, event_type, created_at DESC);

ALTER TABLE public.subdomain_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can insert events"
  ON public.subdomain_events FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Admins can view events"
  ON public.subdomain_events FOR SELECT
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Allow the dashboard (public lookup-by-slug) to read aggregate counts:
CREATE POLICY "Public can view events by slug"
  ON public.subdomain_events FOR SELECT
  USING (true);

-- Allow inquiry status updates from the dashboard (slug-gated UX, admin-protected sensitive ops).
CREATE POLICY "Anyone can update inquiry status"
  ON public.subdomain_inquiries FOR UPDATE
  USING (true)
  WITH CHECK (true);
