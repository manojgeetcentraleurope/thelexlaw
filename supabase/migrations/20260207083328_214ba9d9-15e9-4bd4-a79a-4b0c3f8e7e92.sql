-- Add missing columns to lawyers table
ALTER TABLE public.lawyers 
ADD COLUMN IF NOT EXISTS state_bar_council TEXT,
ADD COLUMN IF NOT EXISTS practice_areas TEXT,
ADD COLUMN IF NOT EXISTS court_levels TEXT[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS languages TEXT[] DEFAULT '{English, Hindi}',
ADD COLUMN IF NOT EXISTS office_address TEXT,
ADD COLUMN IF NOT EXISTS latitude DECIMAL(10, 8),
ADD COLUMN IF NOT EXISTS longitude DECIMAL(11, 8),
ADD COLUMN IF NOT EXISTS premium_plan TEXT CHECK (premium_plan IN ('monthly', 'quarterly', 'annual')),
ADD COLUMN IF NOT EXISTS premium_start_date DATE,
ADD COLUMN IF NOT EXISTS premium_end_date DATE,
ADD COLUMN IF NOT EXISTS contact_clicks INTEGER NOT NULL DEFAULT 0;

-- Create index for faster filtering
CREATE INDEX IF NOT EXISTS idx_lawyers_specializations ON public.lawyers USING GIN (specializations);
CREATE INDEX IF NOT EXISTS idx_lawyers_court_levels ON public.lawyers USING GIN (court_levels);
CREATE INDEX IF NOT EXISTS idx_lawyers_languages ON public.lawyers USING GIN (languages);
CREATE INDEX IF NOT EXISTS idx_lawyers_city_state ON public.lawyers (city, state);
CREATE INDEX IF NOT EXISTS idx_lawyers_premium_verified ON public.lawyers (is_premium, is_verified) WHERE is_active = true;