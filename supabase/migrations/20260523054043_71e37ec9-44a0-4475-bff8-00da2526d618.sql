
ALTER TABLE public.subdomain_inquiries
  ADD COLUMN IF NOT EXISTS whatsapp_status text DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS whatsapp_sent_at timestamptz,
  ADD COLUMN IF NOT EXISTS email_status text DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS email_sent_at timestamptz,
  ADD COLUMN IF NOT EXISTS client_email_status text DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS client_email_sent_at timestamptz,
  ADD COLUMN IF NOT EXISTS read_at timestamptz,
  ADD COLUMN IF NOT EXISTS notification_error text;
