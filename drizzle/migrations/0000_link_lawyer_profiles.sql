CREATE OR REPLACE FUNCTION public.lawyer_profiles_fill_lawyer_id()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.lawyer_id IS NULL AND NEW.registration_id IS NOT NULL THEN
    SELECT l.id INTO NEW.lawyer_id
    FROM public.lawyer_registrations r
    JOIN public.lawyers l ON l.user_id = r.user_id
    WHERE r.id = NEW.registration_id AND r.user_id IS NOT NULL
    LIMIT 1;
  END IF;
  RETURN NEW;
END; $$;

DROP TRIGGER IF EXISTS trg_lawyer_profiles_fill_lawyer_id ON public.lawyer_profiles;
CREATE TRIGGER trg_lawyer_profiles_fill_lawyer_id
BEFORE INSERT OR UPDATE ON public.lawyer_profiles
FOR EACH ROW EXECUTE FUNCTION public.lawyer_profiles_fill_lawyer_id();

CREATE OR REPLACE FUNCTION public.lawyers_link_profiles()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.user_id IS NOT NULL THEN
    UPDATE public.lawyer_profiles p
    SET lawyer_id = NEW.id
    FROM public.lawyer_registrations r
    WHERE p.registration_id = r.id AND r.user_id = NEW.user_id AND p.lawyer_id IS NULL;
  END IF;
  RETURN NEW;
END; $$;

DROP TRIGGER IF EXISTS trg_lawyers_link_profiles ON public.lawyers;
CREATE TRIGGER trg_lawyers_link_profiles
AFTER INSERT OR UPDATE OF user_id ON public.lawyers
FOR EACH ROW EXECUTE FUNCTION public.lawyers_link_profiles();

CREATE OR REPLACE FUNCTION public.lawyer_registrations_link_profiles()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.user_id IS NOT NULL THEN
    UPDATE public.lawyer_profiles p SET lawyer_id = l.id
    FROM public.lawyers l
    WHERE p.registration_id = NEW.id AND p.lawyer_id IS NULL AND l.user_id = NEW.user_id;
  END IF;
  RETURN NEW;
END; $$;

DROP TRIGGER IF EXISTS trg_registrations_link_profiles ON public.lawyer_registrations;
CREATE TRIGGER trg_registrations_link_profiles
AFTER UPDATE OF user_id ON public.lawyer_registrations
FOR EACH ROW EXECUTE FUNCTION public.lawyer_registrations_link_profiles();

UPDATE public.lawyer_profiles p SET lawyer_id = l.id
FROM public.lawyer_registrations r JOIN public.lawyers l ON l.user_id = r.user_id
WHERE p.registration_id = r.id AND p.lawyer_id IS NULL AND r.user_id IS NOT NULL;