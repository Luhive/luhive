-- Certificates of attendance for regular (non-hackathon) events. One more award,
-- 'attendee', and team_name becomes optional: attendees have no team.
-- Spec: docs/hackathon-certificates.md ("Attendance certificates").

ALTER TABLE public.event_certificates
  DROP CONSTRAINT event_certificates_award_check;

ALTER TABLE public.event_certificates
  ADD CONSTRAINT event_certificates_award_check
  CHECK (award IN ('place_1', 'place_2', 'place_3', 'participant', 'attendee'));

ALTER TABLE public.event_certificates
  ALTER COLUMN team_name DROP NOT NULL;

ALTER TABLE public.event_certificates
  ADD CONSTRAINT event_certificates_team_required
  CHECK (award = 'attendee' OR team_name IS NOT NULL);
