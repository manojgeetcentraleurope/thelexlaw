DROP POLICY IF EXISTS "Anyone can update inquiry status" ON public.subdomain_inquiries;

CREATE POLICY "Lawyers can view their inquiries" ON public.subdomain_inquiries
FOR SELECT TO authenticated
USING (EXISTS (SELECT 1 FROM public.lawyers l WHERE l.id = subdomain_inquiries.lawyer_id AND l.user_id = auth.uid())
    OR EXISTS (SELECT 1 FROM public.lawyer_profiles p JOIN public.lawyers l ON l.id = p.lawyer_id
               WHERE p.id = subdomain_inquiries.lawyer_profile_id AND l.user_id = auth.uid()));

CREATE POLICY "Lawyers can update their inquiries" ON public.subdomain_inquiries
FOR UPDATE TO authenticated
USING (EXISTS (SELECT 1 FROM public.lawyers l WHERE l.id = subdomain_inquiries.lawyer_id AND l.user_id = auth.uid())
    OR EXISTS (SELECT 1 FROM public.lawyer_profiles p JOIN public.lawyers l ON l.id = p.lawyer_id
               WHERE p.id = subdomain_inquiries.lawyer_profile_id AND l.user_id = auth.uid()))
WITH CHECK (EXISTS (SELECT 1 FROM public.lawyers l WHERE l.id = subdomain_inquiries.lawyer_id AND l.user_id = auth.uid())
    OR EXISTS (SELECT 1 FROM public.lawyer_profiles p JOIN public.lawyers l ON l.id = p.lawyer_id
               WHERE p.id = subdomain_inquiries.lawyer_profile_id AND l.user_id = auth.uid()));

GRANT SELECT, INSERT, UPDATE ON public.subdomain_inquiries TO authenticated;
GRANT INSERT ON public.subdomain_inquiries TO anon;