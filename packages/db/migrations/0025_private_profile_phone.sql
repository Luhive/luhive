--
-- Moves phone numbers out of public.profiles.
--
-- profiles is readable by everyone (names and avatars are public), and row
-- level security cannot hide one key of a jsonb column. Registration saved the
-- attendee's phone in profiles.metadata, so anyone with the anon key could read
-- it. Phones now live in profile_contacts, readable only by their owner.
--
-- Safe to apply before the matching web deploy: the trigger below catches the
-- old write path and moves the number across.
--

CREATE TABLE public.profile_contacts (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  phone text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.profile_contacts ENABLE ROW LEVEL SECURITY;

-- Default privileges grant everything on new tables to the API roles.
-- Writes go through the service role.
REVOKE ALL ON public.profile_contacts FROM anon, authenticated;
GRANT SELECT ON public.profile_contacts TO authenticated;
GRANT ALL ON public.profile_contacts TO service_role;

CREATE POLICY "Users can read their own contact details" ON public.profile_contacts
  FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()));

-- Keeps phones out of profiles.metadata for good, whoever writes them.
--
-- Only an UPDATE carries the number across. Anyone may attempt an INSERT on
-- profiles, and a BEFORE INSERT trigger still runs when ON CONFLICT DO NOTHING
-- discards the row, so saving there would let a stranger overwrite a phone.
CREATE FUNCTION public.move_profile_phone() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO ''
    AS $$
BEGIN
  IF jsonb_typeof(NEW.metadata) = 'object' AND NEW.metadata ? 'phone' THEN
    IF TG_OP = 'UPDATE' AND btrim(NEW.metadata ->> 'phone') <> '' THEN
      INSERT INTO public.profile_contacts (user_id, phone)
      VALUES (NEW.id, NEW.metadata ->> 'phone')
      ON CONFLICT (user_id) DO UPDATE
        SET phone = EXCLUDED.phone, updated_at = now();
    END IF;
    NEW.metadata := NEW.metadata - 'phone';
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.move_profile_phone() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER trg_move_profile_phone
  BEFORE INSERT OR UPDATE OF metadata ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.move_profile_phone();

-- Existing numbers go through the same trigger.
UPDATE public.profiles
SET metadata = metadata
WHERE jsonb_typeof(metadata) = 'object' AND metadata ? 'phone';
