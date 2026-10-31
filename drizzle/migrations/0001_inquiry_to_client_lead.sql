CREATE OR REPLACE FUNCTION public.subdomain_inquiry_to_lead()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE lid uuid := NEW.lawyer_id;
BEGIN
  IF lid IS NULL AND NEW.lawyer_profile_id IS NOT NULL THEN
    SELECT lawyer_id INTO lid FROM public.lawyer_profiles WHERE id = NEW.lawyer_profile_id;
  END IF;
  IF lid IS NOT NULL THEN
    INSERT INTO public.lawyer_leads (lawyer_id, requester_name, requester_phone, requester_email, issue_summary, source_query)
    VALUES (lid, NEW.visitor_name, coalesce(NEW.visitor_phone, ''), NEW.visitor_email,
            coalesce(NEW.inquiry_text, '(no message)'), 'Website inquiry: ' || NEW.slug);
  END IF;
  RETURN NEW;
END; $$;

DROP TRIGGER IF EXISTS trg_subdomain_inquiry_to_lead ON public.subdomain_inquiries;
CREATE TRIGGER trg_subdomain_inquiry_to_lead
AFTER INSERT ON public.subdomain_inquiries
FOR EACH ROW EXECUTE FUNCTION public.subdomain_inquiry_to_lead();