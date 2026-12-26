--
-- Newsletter signups from the blog: an email when a new recap is out.
--
-- One row per email, no account needed. Emails are personal data, so only the
-- service role reads and writes this table. Spec: docs/newsletter.md.
--

CREATE TABLE public.newsletter_subscribers (
  -- Not guessable, so an unsubscribe link can name the row without the email.
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  language text NOT NULL,
  page text NOT NULL,
  consented_at timestamptz NOT NULL DEFAULT now(),
  unsubscribed_at timestamptz,
  -- Stored normalised so the unique constraint is case-insensitive.
  CONSTRAINT newsletter_subscribers_email_normalised
    CHECK (email = lower(btrim(email)) AND email <> '' AND length(email) <= 320),
  CONSTRAINT newsletter_subscribers_language_check CHECK (language IN ('en', 'az')),
  CONSTRAINT newsletter_subscribers_page_check CHECK (length(page) <= 300)
);

COMMENT ON COLUMN public.newsletter_subscribers.language IS
  'Language of the page the person signed up on, and of the emails they get.';
COMMENT ON COLUMN public.newsletter_subscribers.page IS
  'Path of the page the person signed up on.';
COMMENT ON COLUMN public.newsletter_subscribers.consented_at IS
  'When the person signed up. Set again when they come back after unsubscribing.';
COMMENT ON COLUMN public.newsletter_subscribers.unsubscribed_at IS
  'No newsletter goes to a row where this is set.';

ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;

-- Default privileges grant everything on new tables to the API roles.
REVOKE ALL ON public.newsletter_subscribers FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.newsletter_subscribers TO service_role;
