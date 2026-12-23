--
-- Join questions: any community can ask its members a few questions once.
--
-- Answers can hold phone numbers, so only the service role reads and writes
-- these tables. Who may see what is decided in the web app. Never copy answers
-- to community_members.metadata: everyone can read that table.
--

CREATE TABLE public.community_join_forms (
  community_id uuid PRIMARY KEY REFERENCES public.communities(id) ON DELETE CASCADE,
  is_enabled boolean NOT NULL DEFAULT false,
  -- Same shape as events.custom_questions. The web app validates it.
  questions jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.community_join_answers (
  community_id uuid NOT NULL,
  user_id uuid NOT NULL,
  answers jsonb NOT NULL,
  answered_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (community_id, user_id),
  -- Only members can have answers, and leaving the community deletes them.
  FOREIGN KEY (community_id, user_id)
    REFERENCES public.community_members (community_id, user_id)
    ON UPDATE CASCADE ON DELETE CASCADE
);

ALTER TABLE public.community_join_forms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_join_answers ENABLE ROW LEVEL SECURITY;

-- Default privileges grant everything on new tables to the API roles.
REVOKE ALL ON public.community_join_forms, public.community_join_answers FROM anon, authenticated;
GRANT ALL ON public.community_join_forms, public.community_join_answers TO service_role;
