-- Create lawyers table for directory
CREATE TABLE public.lawyers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  whatsapp TEXT,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  bar_council_id TEXT,
  specializations TEXT[] NOT NULL DEFAULT '{}',
  experience_years INTEGER NOT NULL DEFAULT 0,
  consultation_fee INTEGER NOT NULL DEFAULT 0,
  bio TEXT,
  profile_image TEXT,
  is_verified BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  is_premium BOOLEAN NOT NULL DEFAULT false,
  ai_referrals INTEGER NOT NULL DEFAULT 0,
  profile_views INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create analytics table for tracking referrals
CREATE TABLE public.chat_analytics (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  lawyer_id UUID REFERENCES public.lawyers(id) ON DELETE SET NULL,
  event_type TEXT NOT NULL,
  user_query TEXT,
  detected_area TEXT,
  detected_location TEXT,
  is_urgent BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.lawyers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_analytics ENABLE ROW LEVEL SECURITY;

-- Lawyers are publicly readable (for directory)
CREATE POLICY "Lawyers are viewable by everyone"
ON public.lawyers
FOR SELECT
USING (is_active = true);

-- Only admins can manage lawyers
CREATE POLICY "Admins can manage lawyers"
ON public.lawyers
FOR ALL
USING (has_role(auth.uid(), 'admin'));

-- Analytics are insertable by anyone (for tracking)
CREATE POLICY "Anyone can insert analytics"
ON public.chat_analytics
FOR INSERT
WITH CHECK (true);

-- Only admins can view analytics
CREATE POLICY "Admins can view analytics"
ON public.chat_analytics
FOR SELECT
USING (has_role(auth.uid(), 'admin'));

-- Create trigger for updated_at
CREATE TRIGGER update_lawyers_updated_at
BEFORE UPDATE ON public.lawyers
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create index for faster queries
CREATE INDEX idx_lawyers_specializations ON public.lawyers USING GIN(specializations);
CREATE INDEX idx_lawyers_location ON public.lawyers(city, state);
CREATE INDEX idx_lawyers_premium ON public.lawyers(is_premium, is_verified, is_active);
CREATE INDEX idx_analytics_lawyer ON public.chat_analytics(lawyer_id);
CREATE INDEX idx_analytics_event ON public.chat_analytics(event_type);