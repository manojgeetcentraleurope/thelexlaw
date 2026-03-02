
-- Create contacts table
CREATE TABLE public.contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  subject text NOT NULL DEFAULT 'General Query',
  message text NOT NULL,
  status text NOT NULL DEFAULT 'new',
  admin_notes text,
  replied_at timestamp with time zone,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.contacts ENABLE ROW LEVEL SECURITY;

-- Anyone can submit contact form
CREATE POLICY "Anyone can insert contacts" ON public.contacts FOR INSERT WITH CHECK (true);
-- Admins can view/manage contacts
CREATE POLICY "Admins can manage contacts" ON public.contacts FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- Create lawyer_registrations table
CREATE TABLE public.lawyer_registrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  bar_council_number text NOT NULL,
  state_bar_council text,
  city text NOT NULL,
  state text NOT NULL,
  experience_years integer NOT NULL DEFAULT 0,
  specializations jsonb NOT NULL DEFAULT '[]',
  court_levels jsonb DEFAULT '[]',
  languages jsonb DEFAULT '["English","Hindi"]',
  consultation_fee integer DEFAULT 0,
  bio text,
  office_address text,
  profile_photo_url text,
  certificate_url text,
  sanad_url text,
  status text NOT NULL DEFAULT 'pending',
  rejection_reason text,
  submitted_at timestamp with time zone NOT NULL DEFAULT now(),
  verified_at timestamp with time zone,
  verified_by uuid,
  is_premium boolean DEFAULT false,
  premium_plan text,
  premium_start_date date,
  premium_end_date date
);

ALTER TABLE public.lawyer_registrations ENABLE ROW LEVEL SECURITY;

-- Anyone can submit registration
CREATE POLICY "Anyone can register" ON public.lawyer_registrations FOR INSERT WITH CHECK (true);
-- Admins can manage registrations
CREATE POLICY "Admins can manage registrations" ON public.lawyer_registrations FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- Create tool_usage table
CREATE TABLE public.tool_usage (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tool_name text NOT NULL,
  user_id uuid,
  session_id text,
  inputs jsonb,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.tool_usage ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can insert tool usage" ON public.tool_usage FOR INSERT WITH CHECK (true);
CREATE POLICY "Admins can view tool usage" ON public.tool_usage FOR SELECT USING (public.has_role(auth.uid(), 'admin'));

-- Create document_generations table
CREATE TABLE public.document_generations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  document_type text NOT NULL,
  inputs jsonb,
  downloaded boolean DEFAULT false,
  generated_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.document_generations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can insert document generations" ON public.document_generations FOR INSERT WITH CHECK (true);
CREATE POLICY "Admins can view document generations" ON public.document_generations FOR SELECT USING (public.has_role(auth.uid(), 'admin'));

-- Create storage bucket for lawyer documents
INSERT INTO storage.buckets (id, name, public) VALUES ('lawyer-documents', 'lawyer-documents', false);

-- Storage policies for lawyer documents
CREATE POLICY "Anyone can upload lawyer documents" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'lawyer-documents');
CREATE POLICY "Admins can view lawyer documents" ON storage.objects FOR SELECT USING (bucket_id = 'lawyer-documents' AND public.has_role(auth.uid(), 'admin'));
