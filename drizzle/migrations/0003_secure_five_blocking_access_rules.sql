-- Cloud chat is authenticated-only; guest history remains private in the browser.
DROP POLICY IF EXISTS "Anyone can insert chat sessions" ON public.chat_sessions;
DROP POLICY IF EXISTS "Anyone can view sessions by session_id" ON public.chat_sessions;
DROP POLICY IF EXISTS "Anyone can update sessions by session_id" ON public.chat_sessions;
DROP POLICY IF EXISTS "Anyone can delete sessions by session_id" ON public.chat_sessions;
CREATE POLICY "Owners create chat sessions" ON public.chat_sessions FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid() AND session_id IS NULL);
CREATE POLICY "Owners update chat sessions" ON public.chat_sessions FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid() AND session_id IS NULL);
CREATE POLICY "Owners delete chat sessions" ON public.chat_sessions FOR DELETE TO authenticated USING (user_id = auth.uid());
REVOKE ALL ON public.chat_sessions FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.chat_sessions TO authenticated;
GRANT ALL ON public.chat_sessions TO service_role;
DROP POLICY IF EXISTS "Anyone can insert chat messages" ON public.chat_messages;
DROP POLICY IF EXISTS "View messages of accessible sessions" ON public.chat_messages;
DROP POLICY IF EXISTS "Delete messages of own sessions" ON public.chat_messages;
CREATE POLICY "Owners insert chat messages" ON public.chat_messages FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM public.chat_sessions s WHERE s.id = chat_messages.session_id AND s.user_id = auth.uid()));
CREATE POLICY "Owners and admins read chat messages" ON public.chat_messages FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.chat_sessions s WHERE s.id = chat_messages.session_id AND (s.user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'))));
CREATE POLICY "Owners delete chat messages" ON public.chat_messages FOR DELETE TO authenticated USING (EXISTS (SELECT 1 FROM public.chat_sessions s WHERE s.id = chat_messages.session_id AND s.user_id = auth.uid()));
REVOKE ALL ON public.chat_messages FROM anon;
GRANT SELECT, INSERT, DELETE ON public.chat_messages TO authenticated;
GRANT ALL ON public.chat_messages TO service_role;
DROP POLICY IF EXISTS "Anyone can insert document generations" ON public.document_generations;
CREATE POLICY "Owners insert document generations" ON public.document_generations FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
REVOKE ALL ON public.document_generations FROM anon;
GRANT INSERT, SELECT ON public.document_generations TO authenticated;
GRANT ALL ON public.document_generations TO service_role;
DROP POLICY IF EXISTS "Admin profiles are viewable by everyone" ON public.admin_profiles;
CREATE POLICY "Admins read admin profiles" ON public.admin_profiles FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
REVOKE ALL ON public.admin_profiles FROM anon;
GRANT SELECT, INSERT, UPDATE ON public.admin_profiles TO authenticated;
GRANT ALL ON public.admin_profiles TO service_role;
-- Remove the legacy blanket update policy if present, retain owner/admin policies.
DROP POLICY IF EXISTS "Anyone can update inquiry status" ON public.subdomain_inquiries;
DROP POLICY IF EXISTS "Anyone can submit inquiry" ON public.subdomain_inquiries;
CREATE POLICY "Visitors submit valid website inquiries" ON public.subdomain_inquiries FOR INSERT TO anon, authenticated WITH CHECK (
  EXISTS (SELECT 1 FROM public.lawyer_profiles p JOIN public.lawyers l ON l.id = p.lawyer_id
    WHERE p.id = subdomain_inquiries.lawyer_profile_id AND p.slug = subdomain_inquiries.slug
      AND p.lawyer_id = subdomain_inquiries.lawyer_id AND p.subdomain_status = 'active' AND l.is_active AND l.is_verified)
  AND length(trim(visitor_name)) BETWEEN 1 AND 120
  AND length(trim(inquiry_text)) BETWEEN 1 AND 10000
  AND (length(trim(coalesce(visitor_phone, ''))) BETWEEN 7 AND 25 OR length(trim(coalesce(visitor_email, ''))) BETWEEN 3 AND 254)
  AND NOT is_read AND read_at IS NULL AND status = 'new'
  AND case_value_inr IS NULL AND lawyer_notes IS NULL AND status_updated_at IS NULL
  AND whatsapp_status = 'pending' AND whatsapp_sent_at IS NULL
  AND email_status = 'pending' AND email_sent_at IS NULL
  AND client_email_status = 'pending' AND client_email_sent_at IS NULL AND notification_error IS NULL
);
REVOKE ALL ON public.subdomain_inquiries FROM anon, authenticated;
REVOKE INSERT, UPDATE ON public.subdomain_inquiries FROM anon, authenticated;
GRANT INSERT (id, lawyer_profile_id, lawyer_id, slug, visitor_name, visitor_phone, visitor_email, inquiry_text) ON public.subdomain_inquiries TO anon, authenticated;
GRANT SELECT ON public.subdomain_inquiries TO authenticated;
GRANT UPDATE (is_read, read_at, status, case_value_inr, lawyer_notes, status_updated_at) ON public.subdomain_inquiries TO authenticated;
GRANT ALL ON public.subdomain_inquiries TO service_role;
ALTER TABLE public.chat_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_generations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subdomain_inquiries ENABLE ROW LEVEL SECURITY;