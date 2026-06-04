
CREATE TABLE public.chat_feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID REFERENCES public.chat_sessions(id) ON DELETE CASCADE,
  message_client_id TEXT,
  rating TEXT NOT NULL CHECK (rating IN ('up','down')),
  content_excerpt TEXT,
  persona TEXT,
  chat_mode TEXT,
  user_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT ON public.chat_feedback TO anon;
GRANT SELECT, INSERT ON public.chat_feedback TO authenticated;
GRANT ALL ON public.chat_feedback TO service_role;

ALTER TABLE public.chat_feedback ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit chat feedback"
  ON public.chat_feedback FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Admins can read chat feedback"
  ON public.chat_feedback FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
