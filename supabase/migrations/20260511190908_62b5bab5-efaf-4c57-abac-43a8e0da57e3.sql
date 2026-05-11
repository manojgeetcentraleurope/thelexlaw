
-- lawyer_profiles: white-label subdomain config
CREATE TABLE public.lawyer_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lawyer_id UUID REFERENCES public.lawyers(id) ON DELETE CASCADE,
  registration_id UUID REFERENCES public.lawyer_registrations(id) ON DELETE SET NULL,
  slug TEXT UNIQUE NOT NULL,
  subdomain_status TEXT NOT NULL DEFAULT 'pending_verification',
  subdomain_plan TEXT NOT NULL DEFAULT 'free',
  subdomain_claimed_at TIMESTAMPTZ DEFAULT now(),
  approved_at TIMESTAMPTZ,
  custom_accent_color TEXT DEFAULT '#1a365d',
  tagline TEXT,
  whatsapp_number TEXT,
  office_address TEXT,
  social_links JSONB DEFAULT '{}'::jsonb,
  hero_image_url TEXT,
  logo_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT slug_format CHECK (slug ~ '^[a-z0-9-]{3,40}$'),
  CONSTRAINT valid_status CHECK (subdomain_status IN ('pending_verification','active','suspended')),
  CONSTRAINT valid_plan CHECK (subdomain_plan IN ('free','pro','firm'))
);

CREATE INDEX idx_lawyer_profiles_slug ON public.lawyer_profiles(slug);
CREATE INDEX idx_lawyer_profiles_status ON public.lawyer_profiles(subdomain_status);
CREATE INDEX idx_lawyer_profiles_lawyer ON public.lawyer_profiles(lawyer_id);

ALTER TABLE public.lawyer_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Active profiles viewable by everyone"
  ON public.lawyer_profiles FOR SELECT
  USING (subdomain_status = 'active' OR has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Anyone can claim a slug"
  ON public.lawyer_profiles FOR INSERT
  WITH CHECK (subdomain_status = 'pending_verification');

CREATE POLICY "Admins can manage profiles"
  ON public.lawyer_profiles FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER update_lawyer_profiles_updated_at
  BEFORE UPDATE ON public.lawyer_profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- subdomain_inquiries: leads from white-label pages
CREATE TABLE public.subdomain_inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lawyer_profile_id UUID REFERENCES public.lawyer_profiles(id) ON DELETE CASCADE,
  lawyer_id UUID REFERENCES public.lawyers(id) ON DELETE SET NULL,
  slug TEXT NOT NULL,
  visitor_name TEXT NOT NULL,
  visitor_phone TEXT,
  visitor_email TEXT,
  inquiry_text TEXT,
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_subdomain_inquiries_profile ON public.subdomain_inquiries(lawyer_profile_id);
CREATE INDEX idx_subdomain_inquiries_slug ON public.subdomain_inquiries(slug);

ALTER TABLE public.subdomain_inquiries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit inquiry"
  ON public.subdomain_inquiries FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Admins can view inquiries"
  ON public.subdomain_inquiries FOR SELECT
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can manage inquiries"
  ON public.subdomain_inquiries FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role));
