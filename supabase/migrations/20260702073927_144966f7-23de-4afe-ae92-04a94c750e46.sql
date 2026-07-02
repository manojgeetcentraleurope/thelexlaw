
CREATE TABLE public.lawyer_leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lawyer_id UUID NOT NULL REFERENCES public.lawyers(id) ON DELETE CASCADE,
  requester_name TEXT NOT NULL,
  requester_phone TEXT NOT NULL,
  requester_email TEXT,
  issue_summary TEXT NOT NULL,
  source_query TEXT,
  legal_area TEXT,
  city TEXT,
  status TEXT NOT NULL DEFAULT 'new',
  lawyer_notes TEXT,
  contacted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_lawyer_leads_lawyer_id ON public.lawyer_leads(lawyer_id);
CREATE INDEX idx_lawyer_leads_status ON public.lawyer_leads(status);

GRANT INSERT ON public.lawyer_leads TO anon, authenticated;
GRANT SELECT, UPDATE ON public.lawyer_leads TO authenticated;
GRANT ALL ON public.lawyer_leads TO service_role;

ALTER TABLE public.lawyer_leads ENABLE ROW LEVEL SECURITY;

-- Anyone can submit a lead
CREATE POLICY "Anyone can submit a lead"
  ON public.lawyer_leads FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Lawyer sees own leads (match by email on lawyers row)
CREATE POLICY "Lawyer views own leads"
  ON public.lawyer_leads FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.lawyers l
      WHERE l.id = lawyer_leads.lawyer_id
        AND lower(l.email) = lower((auth.jwt() ->> 'email'))
    )
  );

CREATE POLICY "Lawyer updates own leads"
  ON public.lawyer_leads FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.lawyers l
      WHERE l.id = lawyer_leads.lawyer_id
        AND lower(l.email) = lower((auth.jwt() ->> 'email'))
    )
  );

-- Admins see and manage everything
CREATE POLICY "Admins view all leads"
  ON public.lawyer_leads FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins update all leads"
  ON public.lawyer_leads FOR UPDATE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER update_lawyer_leads_updated_at
  BEFORE UPDATE ON public.lawyer_leads
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
