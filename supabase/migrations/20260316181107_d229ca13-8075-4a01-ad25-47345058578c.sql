
ALTER TABLE public.lawyers 
ADD COLUMN IF NOT EXISTS priority_order integer NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS is_mentor boolean NOT NULL DEFAULT false;

COMMENT ON COLUMN public.lawyers.priority_order IS 'Higher value = higher priority in recommendations. Admin-controlled.';
COMMENT ON COLUMN public.lawyers.is_mentor IS 'Whether this lawyer is available for student mentorship.';
